import { createHash } from "node:crypto";
import * as StoryService from "../services/Story.service.js";
import { isSupportedCoverImage, uploadStoryCoverToCloudinary } from "../services/StoryCover.service.js";

export const uploadWriterStoryCover = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Vui lòng chọn tệp ảnh bìa .jpg hoặc .png." });
        }
        if (!isSupportedCoverImage(req.file.buffer)) {
            return res.status(400).json({ message: "Chỉ chọn ảnh bìa định dạng .jpg hoặc .png." });
        }

        const uploaded = await uploadStoryCoverToCloudinary(req.file);
        return res.status(201).json({
            message: "Tải ảnh bìa lên thành công.",
            coverImage: uploaded.url,
            publicId: uploaded.publicId
        });
    } catch (error) {
        console.error("Error uploading writer story cover:", error);
        if (error.code === "CLOUDINARY_NOT_CONFIGURED") {
            return res.status(503).json({ message: error.message });
        }
        return res.status(502).json({ message: "Tải ảnh bìa lên thất bại. Vui lòng thử lại." });
    }
};

export const getAllAprrovedStories = async (req, res) => {
    try {
        const result = await StoryService.getAllApprovedStoriesService();
        if (result.error) {
            return res.status(result.statusCode || 404).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in getAprrovedAllStories controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getAllStories = async (req, res) => {
    try {
        const result = await StoryService.getAllStoriesService();
        if (result.error) {
            return res.status(result.statusCode || 404).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in getAllStories controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getWriterStories = async (req, res) => {
    try {
        const { status, search } = req.query;
        const result = await StoryService.getWriterStoriesService(req.writer._id, { status, search });
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in getWriterStories controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getWriterStoryById = async (req, res) => {
    try {
        const { storyId } = req.params;
        const result = await StoryService.getWriterStoryByIdService(req.writer._id, storyId);
        if (result.error) {
            return res.status(result.statusCode || 404).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in getWriterStoryById controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const createWriterStory = async (req, res) => {
    try {
        const result = await StoryService.createWriterStoryService(req.writer._id, req.body);
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(201).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in createWriterStory controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const updateWriterStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const result = await StoryService.updateWriterStoryService(req.writer._id, storyId, req.body);
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in updateWriterStory controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const updateWriterStoryStatus = async (req, res) => {
    try {
        const { storyId } = req.params;
        const { status } = req.body;
        const result = await StoryService.updateWriterStoryStatusService(req.writer._id, storyId, status);
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in updateWriterStoryStatus controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const deleteWriterStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        const result = await StoryService.deleteWriterStoryService(req.writer._id, storyId);
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in deleteWriterStory controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getActiveCategories = async (req, res) => {
    try {
        const result = await StoryService.getActiveCategoriesService();
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error
            });
        }
        return res.status(200).json({
            ...result
        });
    }
    catch (error) {
        console.log("Error in getActiveCategories controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getReaderStoryDetail = async (req, res) => {
    try {
        const { storyId } = req.params;
        const result = await StoryService.getReaderStoryDetailService(storyId, req.reader?._id);
        if (result.error) {
            return res.status(result.statusCode || 404).json({
                message: result.error
            });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in getReaderStoryDetail controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getReaderChapterContent = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const viewerKey = req.reader?._id
            ? `reader:${req.reader._id}`
            : `guest:${createHash("sha256").update(`${req.ip}|${req.get("user-agent") || ""}`).digest("hex")}`;
        const result = await StoryService.getReaderChapterContentService(storyId, chapterId, req.reader?._id, viewerKey);
        if (result.error) {
            return res.status(result.statusCode || 404).json({
                message: result.error
            });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in getReaderChapterContent controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const purchaseChapter = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const result = await StoryService.purchaseChapterService(req.reader._id, storyId, chapterId);
        if (result.error) {
            return res.status(result.statusCode || 400).json({
                message: result.error,
                walletBalance: result.walletBalance,
                requiredPrice: result.requiredPrice
            });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in purchaseChapter controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
