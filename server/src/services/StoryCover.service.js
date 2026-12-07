import { Readable } from "node:stream";
import { v2 as cloudinary } from "cloudinary";

export const isSupportedCoverImage = (buffer) => {
    if (!Buffer.isBuffer(buffer)) return false;

    const isJpeg = buffer.length >= 3 &&
        buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const isPng = buffer.length >= pngSignature.length &&
        pngSignature.every((byte, index) => buffer[index] === byte);

    return isJpeg || isPng;
};

export const uploadStoryCoverToCloudinary = (file, folder = "inkverse/story-covers") => {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
        const error = new Error("Cloudinary chưa được cấu hình trên máy chủ.");
        error.code = "CLOUDINARY_NOT_CONFIGURED";
        return Promise.reject(error);
    }

    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({
            folder,
            resource_type: "image",
            allowed_formats: ["jpg", "png"],
            use_filename: false,
            unique_filename: true
        }, (error, result) => {
            if (error) return reject(error);
            if (!result?.secure_url) return reject(new Error("Cloudinary không trả về đường dẫn ảnh."));
            resolve({ url: result.secure_url, publicId: result.public_id });
        });

        const source = Readable.from([file.buffer]);
        source.on("error", reject);
        uploadStream.on("error", reject);
        source.pipe(uploadStream);
    });
};
