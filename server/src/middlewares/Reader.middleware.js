import jwt from "jsonwebtoken";
import Reader from "../models/Reader.js";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";
import { getAccountLockMessage, reactivateExpiredAccountLock } from "../services/AccountLock.service.js";
import { ACCOUNT_ROLE } from "../constants/AccountRole.constant.js";
import { createAccountRoleSession } from "../services/AccountRole.service.js";

export const ReaderAuthorize = async (req, res, next) => {
    try {
        let token = null;

        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const reader = await Reader.findById(decoded.id).select("-password");
        if (!reader) {
            return res.status(401).json({
                message: "Tài khoản độc giả không tồn tại."
            });
        }

        await reactivateExpiredAccountLock(reader, READER_ISACTIVE.ACTIVE);
        if (reader.isActive !== READER_ISACTIVE.ACTIVE) {
            return res.status(403).json({
                code: "ACCOUNT_LOCKED",
                message: getAccountLockMessage(reader)
            });
        }
        const accountRole = reader.accountRole || ACCOUNT_ROLE.READER;
        if (accountRole !== ACCOUNT_ROLE.READER) {
            const session = await createAccountRoleSession(reader.email, accountRole);
            if (session) {
                return res.status(409).json({
                    code: "ACCOUNT_ROLE_CHANGED",
                    ...session,
                    message: "Vai trò tài khoản đã được thay đổi. Đang chuyển đến giao diện phù hợp."
                });
            }
        }
        if (Number(decoded.sessionVersion || 0) !== Number(reader.sessionVersion || 0)) {
            return res.status(401).json({
                code: "SESSION_REVOKED",
                message: "Phiên làm việc đã bị thu hồi. Vui lòng đăng nhập lại."
            });
        }

        req.reader = reader;
        req.user = decoded;

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                message: "Token xác thực không hợp lệ."
            });
        }

        console.error("Error in ReaderAuthorize middleware:", error);
        return res.status(500).json({
            message: "Lỗi hệ thống khi xác thực quyền độc giả."
        });
    }
};

export const ReaderOptionalAuthorize = (req, res, next) => {
    const hasBearerToken = req.headers.authorization && req.headers.authorization.startsWith("Bearer ");
    const hasCookieToken = req.cookies && req.cookies.token;

    return hasBearerToken || hasCookieToken
        ? ReaderAuthorize(req, res, next)
        : next();
};

export const isReaderActive = async (req, res, next) => {
    try {
        let reader = req.reader;

        if (!reader) {
            let token = null;
            if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
                token = req.headers.authorization.split(" ")[1];
            } else if (req.cookies && req.cookies.token) {
                token = req.cookies.token;
            }

            if (token) {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                reader = await Reader.findById(decoded.id).select("-password");
                if (reader) {
                    req.reader = reader;
                    req.user = decoded;
                }
            } else {
                const readerId = req.params.readerId || req.params.id || req.body.readerId;
                if (readerId) {
                    reader = await Reader.findById(readerId).select("-password");
                    if (reader) {
                        req.reader = reader;
                    }
                }
            }
        }

        if (!reader) {
            return res.status(401).json({
                message: "Không tìm thấy thông tin tài khoản độc giả để kiểm tra trạng thái."
            });
        }

        await reactivateExpiredAccountLock(reader, READER_ISACTIVE.ACTIVE);
        if (reader.isActive !== READER_ISACTIVE.ACTIVE) {
            return res.status(403).json({
                code: "ACCOUNT_LOCKED",
                message: getAccountLockMessage(reader)
            });
        }

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                message: "Token xác thực không hợp lệ."
            });
        }

        console.error("Error in isReaderActive middleware:", error);
        return res.status(500).json({
            message: "Lỗi hệ thống khi kiểm tra trạng thái tài khoản độc giả."
        });
    }
};
