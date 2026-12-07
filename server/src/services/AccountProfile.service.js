import Reader from "../models/Reader.js";
import Writer from "../models/Writer.js";
import Admin from "../models/Admin.js";
import { uploadStoryCoverToCloudinary } from "./StoryCover.service.js";

const getAccount = (accountType, accountId) => {
    const Model = { reader: Reader, writer: Writer, admin: Admin }[accountType];
    return Model ? Model.findById(accountId) : null;
};

const publicAccount = (accountType, account) => {
    const value = account.toObject();
    delete value.password;
    return { ...value, accountType };
};

export const updateAccountProfileService = async (accountType, accountId, { displayName, bio } = {}) => {
    const account = await getAccount(accountType, accountId);
    if (!account) return { error: "Không tìm thấy tài khoản", statusCode: 404 };

    const name = typeof displayName === "string" ? displayName.trim() : undefined;
    if (name !== undefined && !name) return { error: "Tên hiển thị không được để trống", statusCode: 400 };
    if (name !== undefined) {
        if (accountType === "reader") account.fullName = name;
        else if (accountType === "writer") account.penName = name;
        else account.username = name;
    }
    if (bio !== undefined) {
        if (typeof bio !== "string" || bio.length > 2000) {
            return { error: "Giới thiệu bản thân tối đa 2.000 ký tự", statusCode: 400 };
        }
        account.bio = bio.trim() || null;
    }
    await account.save();
    return { message: "Cập nhật thành công", user: publicAccount(accountType, account) };
};

export const updateAccountAvatarService = async (accountType, accountId, file) => {
    if (!file?.buffer) return { error: "Vui lòng chọn ảnh đại diện", statusCode: 400 };
    const account = await getAccount(accountType, accountId);
    if (!account) return { error: "Không tìm thấy tài khoản", statusCode: 404 };
    try {
        const uploaded = await uploadStoryCoverToCloudinary(file, "inkverse/avatars");
        account.avatarUrl = uploaded.url;
        await account.save();
        return { message: "Cập nhật thành công", user: publicAccount(accountType, account) };
    } catch (error) {
        console.error("Avatar upload failed:", error.message);
        return { error: error.code === "CLOUDINARY_NOT_CONFIGURED" ? error.message : "Không thể tải ảnh đại diện lên máy chủ.", statusCode: 503 };
    }
};

export const changeAccountPasswordService = async (accountType, accountId, { currentPassword, newPassword, confirmPassword } = {}) => {
    const account = await getAccount(accountType, accountId);
    if (!account) return { error: "Không tìm thấy tài khoản", statusCode: 404 };
    if (typeof currentPassword !== "string" || !(await account.comparePassword(currentPassword))) {
        return { error: "Mật khẩu hiện tại không đúng", statusCode: 400 };
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return { error: "Mật khẩu mới phải có từ 8 ký tự trở lên", statusCode: 400 };
    }
    if (newPassword !== confirmPassword) {
        return { error: "Mật khẩu xác nhận không khớp", statusCode: 400 };
    }
    account.password = newPassword;
    await account.save();
    return { message: "Cập nhật thành công" };
};
