import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Reader from "../models/Reader.js";
import Writer from "../models/Writer.js";
import { ACCOUNT_ROLE } from "../constants/AccountRole.constant.js";
import { ADMIN_ROLE, ADMIN_ISACTIVE } from "../constants/Admin.constant.js";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";
import { WRITER_ISACTIVE } from "../constants/Writer.constant.js";

export const ACCOUNT_ROLE_NOTIFICATION = "Tài khoản của bạn đã được thay đổi quyền";

const roleModels = {
    [ACCOUNT_ROLE.READER]: { Model: Reader, type: ACCOUNT_ROLE.READER },
    [ACCOUNT_ROLE.WRITER]: { Model: Writer, type: ACCOUNT_ROLE.WRITER },
    [ACCOUNT_ROLE.MANAGER]: { Model: Admin, type: ACCOUNT_ROLE.MANAGER }
};

const roleLabels = {
    [ACCOUNT_ROLE.READER]: "Độc giả",
    [ACCOUNT_ROLE.WRITER]: "Tác giả",
    [ACCOUNT_ROLE.MANAGER]: "Người quản lý"
};

const fallbackRole = {
    Reader: ACCOUNT_ROLE.READER,
    Writer: ACCOUNT_ROLE.WRITER,
    Admin: ACCOUNT_ROLE.MANAGER
};

const cleanAccount = (account) => {
    if (!account) return null;
    const data = typeof account.toObject === "function" ? account.toObject() : { ...account };
    delete data.password;
    delete data.sessionVersion;
    delete data.passwordResetOtpHash;
    delete data.passwordResetOtpExpiresAt;
    return data;
};

const getProfileName = (account, role) => {
    if (role === ACCOUNT_ROLE.READER) return account.fullName || account.username || account.penName || account.email;
    if (role === ACCOUNT_ROLE.WRITER) return account.penName || account.fullName || account.username || account.email;
    return account.username || account.fullName || account.penName || account.email;
};

const readAllByEmail = async (email) => {
    const [reader, writer, admin] = await Promise.all([
        Reader.findOne({ email }),
        Writer.findOne({ email }),
        Admin.findOne({ email })
    ]);
    return { reader, writer, admin };
};

const getAccountRole = (account, type) => account?.accountRole || fallbackRole[type];

const chooseSource = (accounts) => {
    const candidates = [
        accounts.reader && { account: accounts.reader, type: "Reader" },
        accounts.writer && { account: accounts.writer, type: "Writer" },
        accounts.admin && { account: accounts.admin, type: "Admin" }
    ].filter(Boolean);
    candidates.sort((a, b) => new Date(b.account.updatedAt || b.account.createdAt || 0) - new Date(a.account.updatedAt || a.account.createdAt || 0));
    const assignedRole = candidates.find(item => item.account.accountRole)?.account.accountRole;
    const activeProfile = candidates.find(item => fallbackRole[item.type] === assignedRole);
    if (activeProfile) return activeProfile;
    return candidates[0] || null;
};

const mapActiveStatus = (source, targetRole) => {
    const status = Number(source.isActive ?? 1);
    if (status === 1) return 1;
    if (targetRole === ACCOUNT_ROLE.READER) return READER_ISACTIVE.INACTIVE;
    if (targetRole === ACCOUNT_ROLE.WRITER) return status === 2 ? WRITER_ISACTIVE.BANNED : WRITER_ISACTIVE.INACTIVE;
    return status === 2 ? ADMIN_ISACTIVE.BANNED : ADMIN_ISACTIVE.INACTIVE;
};

const insertTargetProfile = async (targetRole, source, email, notice) => {
    const { Model } = roleModels[targetRole];
    const now = new Date();
    const profile = {
        email,
        password: source.password,
        accountRole: targetRole,
        roleNotice: notice,
        sessionVersion: 0,
        isActive: mapActiveStatus(source, targetRole),
        banReason: source.banReason || null,
        banUntil: source.banUntil || null,
        avatarUrl: source.avatarUrl || null,
        createdAt: now,
        updatedAt: now
    };

    if (targetRole === ACCOUNT_ROLE.READER) {
        profile.fullName = source.fullName || source.penName || source.username || email;
        profile.walletBalance = source.walletBalance || 0;
        profile.pendingTopupCredits = source.pendingTopupCredits || [];
    } else if (targetRole === ACCOUNT_ROLE.WRITER) {
        profile.penName = source.penName || source.fullName || source.username || email;
        profile.bio = source.bio || null;
        profile.revenueBalance = source.revenueBalance || 0;
    } else {
        profile.username = source.username || email;
        profile.phone = source.phone || "Chưa cập nhật";
        profile.role = source.role === ADMIN_ROLE.SUPERADMIN ? ADMIN_ROLE.SUPERADMIN : ADMIN_ROLE.ADMIN;
    }

    await Model.collection.insertOne(profile);
    return Model.findOne({ email });
};

export const updateAccountRoleService = async ({ email, role }, requester) => {
    const normalizedEmail = String(email || "").trim();
    if (!normalizedEmail || !Object.values(ACCOUNT_ROLE).includes(role)) {
        return { error: "Thông tin tài khoản hoặc vai trò không hợp lệ.", statusCode: 400 };
    }

    const accounts = await readAllByEmail(normalizedEmail);
    const selected = chooseSource(accounts);
    if (!selected) return { error: "Không tìm thấy tài khoản.", statusCode: 404 };

    const isSelfSuperAdmin = Boolean(
        requester?.role == ADMIN_ROLE.SUPERADMIN &&
        String(requester?._id) === String(accounts.admin?._id)
    );
    if (isSelfSuperAdmin && role !== ACCOUNT_ROLE.MANAGER) {
        return { error: "Super Admin không thể tự hạ quyền của chính mình.", statusCode: 403 };
    }

    if (getAccountRole(selected.account, selected.type) === role) {
        return { message: "Vai trò tài khoản đã được cập nhật.", account: { email: normalizedEmail, role, roleLabel: roleLabels[role] } };
    }

    const target = accounts[
        role === ACCOUNT_ROLE.READER ? "reader" : role === ACCOUNT_ROLE.WRITER ? "writer" : "admin"
    ] || await insertTargetProfile(role, selected.account, normalizedEmail, ACCOUNT_ROLE_NOTIFICATION);

    const targetLock = Number(target.isActive ?? 1) === 1 ? selected.account : target;

    await roleModels[role].Model.collection.updateOne(
        { _id: target._id },
        {
            $set: {
                password: selected.account.password,
                isActive: mapActiveStatus(targetLock, role),
                banReason: targetLock.banReason || null,
                banUntil: targetLock.banUntil || null
            }
        }
    );

    const updates = await Promise.all([
        Reader.updateOne({ email: normalizedEmail }, { $set: { accountRole: role, roleNotice: ACCOUNT_ROLE_NOTIFICATION }, $inc: { sessionVersion: 1 } }),
        Writer.updateOne({ email: normalizedEmail }, { $set: { accountRole: role, roleNotice: ACCOUNT_ROLE_NOTIFICATION }, $inc: { sessionVersion: 1 } }),
        Admin.updateOne({ email: normalizedEmail }, { $set: { accountRole: role, roleNotice: ACCOUNT_ROLE_NOTIFICATION }, $inc: { sessionVersion: 1 } })
    ]);

    if (role === ACCOUNT_ROLE.MANAGER && target.role !== ADMIN_ROLE.SUPERADMIN) {
        await Admin.updateOne({ _id: target._id }, { $set: { role: ADMIN_ROLE.ADMIN } });
    }

    return {
        message: "Cập nhật quyền thành công.",
        notification: ACCOUNT_ROLE_NOTIFICATION,
        account: { email: normalizedEmail, role, roleLabel: roleLabels[role] },
        changed: updates.some(result => result.modifiedCount > 0)
    };
};

export const getAdminAccountsService = async () => {
    const [readers, writers, admins] = await Promise.all([
        Reader.find({}).select("-password -sessionVersion -passwordResetOtpHash -passwordResetOtpExpiresAt").lean(),
        Writer.find({}).select("-password -sessionVersion -passwordResetOtpHash -passwordResetOtpExpiresAt").lean(),
        Admin.find({}).select("-password -sessionVersion -passwordResetOtpHash -passwordResetOtpExpiresAt").lean()
    ]);
    const all = [
        ...readers.map(account => ({ account, type: "Reader", role: getAccountRole(account, "Reader") })),
        ...writers.map(account => ({ account, type: "Writer", role: getAccountRole(account, "Writer") })),
        ...admins.map(account => ({ account, type: "Admin", role: getAccountRole(account, "Admin") }))
    ];
    const byEmail = new Map();
    for (const item of all) {
        const email = String(item.account.email || "").toLowerCase();
        if (!email) continue;
        const existing = byEmail.get(email);
        const isCanonical = item.role === fallbackRole[item.type];
        const existingCanonical = existing?.role === fallbackRole[existing?.type];
        if (!existing || (item.role === "manager" && item.type === "Admin") || (isCanonical && !existingCanonical)) {
            byEmail.set(email, item);
        }
    }

    const accounts = [...byEmail.values()].map(({ account, type, role }) => ({
        _id: String(account._id),
        email: account.email,
        name: getProfileName(account, role),
        avatarUrl: account.avatarUrl || null,
        role,
        roleLabel: roleLabels[role],
        accountType: type,
        isActive: account.isActive ?? 1,
        adminLevel: type === "Admin" ? account.role : null
    })).sort((a, b) => a.name.localeCompare(b.name, "vi"));

    return { total: accounts.length, accounts };
};

export const createAccountRoleSession = async (email, role, { consumeNotification = true } = {}) => {
    const config = roleModels[role];
    if (!config) return null;
    const account = await config.Model.findOne({ email });
    if (!account) return null;

    let notification = account.roleNotice || null;
    if (consumeNotification && notification) {
        await Promise.all([
            Reader.updateMany({ email }, { $set: { roleNotice: null } }),
            Writer.updateMany({ email }, { $set: { roleNotice: null } }),
            Admin.updateMany({ email }, { $set: { roleNotice: null } })
        ]);
    }

    let payload;
    if (role === ACCOUNT_ROLE.MANAGER) {
        payload = { id: account._id, role: account.role || ADMIN_ROLE.ADMIN, sessionVersion: account.sessionVersion || 0 };
    } else {
        payload = { id: account._id, role, sessionVersion: account.sessionVersion || 0 };
    }
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    const user = cleanAccount(account);
    return { role, token, user, notification };
};

export const consumeRoleNotification = async (account) => {
    const notification = account?.roleNotice || null;
    if (notification && account?._id) {
        await Promise.all([
            Reader.updateMany({ email: account.email }, { $set: { roleNotice: null } }),
            Writer.updateMany({ email: account.email }, { $set: { roleNotice: null } }),
            Admin.updateMany({ email: account.email }, { $set: { roleNotice: null } })
        ]);
    }
    return notification;
};

export const accountRoleLabel = role => roleLabels[role] || role;
