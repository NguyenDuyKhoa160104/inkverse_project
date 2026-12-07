import multer from "multer";
import path from "node:path";

const MAX_COVER_SIZE = 2 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png"]);

const coverUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_COVER_SIZE, files: 1 },
    fileFilter: (_req, file, callback) => {
        const extension = path.extname(file.originalname || "").toLowerCase();
        const isAllowedExtension = extension === ".jpg" || extension === ".png";
        if (!isAllowedExtension || (file.mimetype && !allowedMimeTypes.has(file.mimetype))) {
            const error = new Error("Chỉ chọn ảnh bìa định dạng .jpg hoặc .png.");
            error.code = "INVALID_COVER_FORMAT";
            return callback(error);
        }
        callback(null, true);
    }
});

export const uploadStoryCoverFile = (req, res, next) => {
    coverUpload.single("coverImage")(req, res, (error) => {
        if (!error) return next();

        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "Dung lượng ảnh bìa không được vượt quá 2MB." });
        }
        if (error.code === "INVALID_COVER_FORMAT") {
            return res.status(400).json({ message: error.message });
        }
        return res.status(400).json({ message: "Không thể đọc tệp ảnh bìa đã chọn." });
    });
};
