import multer from "multer";
import path from "node:path";
import { isSupportedCoverImage } from "../services/StoryCover.service.js";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png"]);
const avatarUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_AVATAR_SIZE, files: 1 },
    fileFilter: (_req, file, callback) => {
        const extension = path.extname(file.originalname || "").toLowerCase();
        if (!new Set([".jpg", ".png"]).has(extension) || !allowedMimeTypes.has(file.mimetype)) {
            const error = new Error("Ảnh đại diện chỉ chấp nhận định dạng .jpg hoặc .png.");
            error.code = "INVALID_AVATAR_FORMAT";
            return callback(error);
        }
        callback(null, true);
    }
});

export const uploadAvatarFile = (req, res, next) => {
    avatarUpload.single("avatar")(req, res, (error) => {
        if (!error) {
            if (req.file && !isSupportedCoverImage(req.file.buffer)) {
                return res.status(400).json({ message: "Ảnh đại diện không đúng định dạng .jpg hoặc .png." });
            }
            return next();
        }
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "Dung lượng ảnh không được vượt quá 2MB." });
        }
        if (error.code === "INVALID_AVATAR_FORMAT") {
            return res.status(400).json({ message: error.message });
        }
        return res.status(400).json({ message: "Không thể đọc tệp ảnh đại diện đã chọn." });
    });
};
