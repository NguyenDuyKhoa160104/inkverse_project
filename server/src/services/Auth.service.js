import Admin from "../models/Admin.js";
import Reader from "../models/Reader.js";
import Writer from "../models/Writer.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash, randomInt } from "crypto";
import { ADMIN_ISACTIVE } from "../constants/Admin.constant.js";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";
import { WRITER_ISACTIVE } from "../constants/Writer.constant.js";
import { getAccountLockMessage, reactivateExpiredAccountLock } from "./AccountLock.service.js";
import { ACCOUNT_ROLE } from "../constants/AccountRole.constant.js";
import { consumeRoleNotification } from "./AccountRole.service.js";

export const loginAdminService = async (username, password) => {
    try {
        let admin = await Admin.findOne({ username });
        if (!admin) {
            return { error: "Tên đăng nhập chưa tồn tại." };
        }
        if (admin.isActive == ADMIN_ISACTIVE.BANNED) {
            return { error: "Tài khoản của bạn đã bị cấm vĩnh viễn." };
        }
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return { error: "Sai mật khẩu." };
        }

        const accountRole = admin.accountRole || ACCOUNT_ROLE.MANAGER;
        if (accountRole !== ACCOUNT_ROLE.MANAGER) {
            const notification = await consumeRoleNotification(admin);
            return { error: "Vai trò tài khoản đã được thay đổi. Vui lòng đăng nhập tại giao diện phù hợp.", code: "ACCOUNT_ROLE_CHANGED", role: accountRole, notification, statusCode: 409 };
        }
        const notification = await consumeRoleNotification(admin);

        const token = jwt.sign(
            { id: admin._id, role: admin.role, sessionVersion: admin.sessionVersion || 0 },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        admin = admin.toObject();
        delete admin.password;
        delete admin.sessionVersion;

        return { admin, token, notification };
    }
    catch (error) {
        console.log("Error in login service:", error);
        return { error: "Lỗi hệ thống" };
    }
}

export const loginReaderService = async (email, password) => {
    try {
        let reader = await Reader.findOne({ email });
        if (!reader) {
            return { error: "Email chưa tồn tại." };
        }
        const isMatch = await bcrypt.compare(password, reader.password);
        if (!isMatch) {
            return { error: "Sai mật khẩu." };
        }

        const accountRole = reader.accountRole || ACCOUNT_ROLE.READER;
        if (accountRole !== ACCOUNT_ROLE.READER) {
            const notification = await consumeRoleNotification(reader);
            return { error: "Vai trò tài khoản đã được thay đổi. Vui lòng đăng nhập tại giao diện phù hợp.", code: "ACCOUNT_ROLE_CHANGED", role: accountRole, notification, statusCode: 409 };
        }
        await reactivateExpiredAccountLock(reader, READER_ISACTIVE.ACTIVE);
        if (reader.isActive !== READER_ISACTIVE.ACTIVE) {
            return {
                error: getAccountLockMessage(reader),
                code: "ACCOUNT_LOCKED",
                statusCode: 403
            };
        }

        const token = jwt.sign(
            { id: reader._id, sessionVersion: reader.sessionVersion || 0 },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        const notification = await consumeRoleNotification(reader);
        reader = reader.toObject();
        delete reader.password;
        delete reader.sessionVersion;

        return { reader, token, notification };
    }
    catch (error) {
        console.log("Error in loginReaderService:", error);
        return { error: "Lỗi hệ thống" };
    }
}

export const loginWriterService = async (email, password) => {
    try {
        let writer = await Writer.findOne({ email });
        if (!writer) {
            return { error: "Email chưa tồn tại." };
        }
        const isMatch = await bcrypt.compare(password, writer.password);
        if (!isMatch) {
            return { error: "Sai mật khẩu." };
        }

        const accountRole = writer.accountRole || ACCOUNT_ROLE.WRITER;
        if (accountRole !== ACCOUNT_ROLE.WRITER) {
            const notification = await consumeRoleNotification(writer);
            return { error: "Vai trò tài khoản đã được thay đổi. Vui lòng đăng nhập tại giao diện phù hợp.", code: "ACCOUNT_ROLE_CHANGED", role: accountRole, notification, statusCode: 409 };
        }
        await reactivateExpiredAccountLock(writer, WRITER_ISACTIVE.ACTIVE);
        if (writer.isActive !== WRITER_ISACTIVE.ACTIVE) {
            return {
                error: getAccountLockMessage(writer),
                code: "ACCOUNT_LOCKED",
                statusCode: 403
            };
        }

        const token = jwt.sign(
            { id: writer._id, role: writer.role, sessionVersion: writer.sessionVersion || 0 },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        const notification = await consumeRoleNotification(writer);
        writer = writer.toObject();
        delete writer.password;
        delete writer.sessionVersion;

        return { writer, token, notification };
    }
    catch (error) {
        console.log("Error in loginWriterService:", error);
        return { error: "Lỗi hệ thống" };
    }
}

const accountModels = { reader: Reader, writer: Writer };
const hashOtp = (otp) => createHash("sha256").update(otp).digest("hex");

export const requestPasswordResetOtp = async (accountType, email) => {
    const Model = accountModels[accountType];
    if (!Model) return { error: "Loại tài khoản không hợp lệ." };
    const account = await Model.findOne({ email: String(email || "").trim().toLowerCase() });
    if (account) {
        const otp = String(randomInt(0, 1000000)).padStart(6, "0");
        account.passwordResetOtpHash = hashOtp(otp);
        account.passwordResetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await account.save();
        console.info(`[PASSWORD RESET OTP] type=${accountType} email=${account.email} otp=${otp} expiresIn=10m`);
    }
    return { message: "Nếu email tồn tại, mã OTP đã được tạo. Kiểm tra console của server." };
};

export const resetPasswordWithOtp = async (accountType, email, otp, newPassword) => {
    const Model = accountModels[accountType];
    if (!Model) return { error: "Loại tài khoản không hợp lệ." };
    if (typeof newPassword !== "string" || newPassword.length < 6) return { error: "Mật khẩu phải có ít nhất 6 ký tự." };
    const account = await Model.findOne({ email: String(email || "").trim().toLowerCase() });
    if (!account || !account.passwordResetOtpHash || !account.passwordResetOtpExpiresAt || account.passwordResetOtpExpiresAt < new Date()) {
        return { error: "OTP không hợp lệ hoặc đã hết hạn." };
    }
    if (hashOtp(String(otp || "")) !== account.passwordResetOtpHash) return { error: "OTP không hợp lệ hoặc đã hết hạn." };
    account.password = newPassword;
    account.passwordResetOtpHash = null;
    account.passwordResetOtpExpiresAt = null;
    await account.save();
    return { message: "Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới." };
};

export const writerRegisterService = async (penName, email, password) => {
    try {
        const existingWriter = await Writer.findOne({
            $or: [
                { penName: penName },
                { email: email }
            ]
        });

        if (existingWriter) {
            if (existingWriter.email === email) {
                return { error: "Email đã được đăng ký" };
            }

            if (existingWriter.penName === penName) {
                return { error: "Bút danh đã tồn tại" };
            }
        }

        const newWriter = await Writer.create({
            penName: penName,
            email: email,
            password: password
        });

        const writerData = newWriter.toObject();
        delete writerData.password;

        return {
            message: "Đã đăng ký thành công tác giả!",
            writerData
        }
    }
    catch (error) {
        console.log("Error in writerRegisterService:", error);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(
                item => item.message
            );

            return { error: messages.join(", ") };
        }

        if (error.code === 11000) {
            return { error: "Email đã được đăng ký" };
        }

        return { error: "Lỗi hệ thống" };
    }
}

export const readerRegisterService = async (fullName, email, password) => {
    try {
        const existingReader = await Reader.findOne({ email: email },
        )

        if (existingReader) {
            return { error: "Email đã được đăng ký" };
        }

        const newReader = await Reader.create({
            fullName: fullName,
            email: email,
            password: password
        })

        const readerData = newReader.toObject();
        delete readerData.password

        return {
            message: "Đã đăng ký tài khoản độc giả thành công!",
            readerData
        }
    }
    catch (error) {
        console.log("Error in readerRegisterService:", error);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(
                item => item.message
            );

            return { error: messages.join(", ") };
        }

        if (error.code === 11000) {
            return { error: "Email đã được đăng ký" };
        }

        return { error: "Lỗi hệ thống" };
    }
}
