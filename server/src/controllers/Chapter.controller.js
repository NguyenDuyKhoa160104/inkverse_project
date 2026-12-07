import * as ChapterService from "../services/Chapter.service.js";

export const getWriterChapters = async (req, res) => {
    try {
        const { storyId } = req.params;
        const { status, search } = req.query;
        const result = await ChapterService.getWriterChaptersByStoryService(req.writer._id, storyId, { status, search });
        if (result.error) {
            return res.status(result.statusCode || 400).json({ message: result.error });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in getWriterChapters controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getWriterChapterById = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const result = await ChapterService.getWriterChapterByIdService(req.writer._id, storyId, chapterId);
        if (result.error) {
            return res.status(result.statusCode || 404).json({ message: result.error });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in getWriterChapterById controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const createWriterChapter = async (req, res) => {
    try {
        const { storyId } = req.params;
        const result = await ChapterService.createWriterChapterService(req.writer._id, storyId, req.body);
        if (result.error) {
            return res.status(result.statusCode || 400).json({ message: result.error });
        }
        return res.status(201).json({ ...result });
    } catch (error) {
        console.log("Error in createWriterChapter controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const updateWriterChapter = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const result = await ChapterService.updateWriterChapterService(req.writer._id, storyId, chapterId, req.body);
        if (result.error) {
            return res.status(result.statusCode || 400).json({ message: result.error });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in updateWriterChapter controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const updateWriterChapterStatus = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const { status } = req.body;
        const result = await ChapterService.updateWriterChapterStatusService(req.writer._id, storyId, chapterId, status);
        if (result.error) {
            return res.status(result.statusCode || 400).json({ message: result.error });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in updateWriterChapterStatus controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const deleteWriterChapter = async (req, res) => {
    try {
        const { storyId, chapterId } = req.params;
        const result = await ChapterService.deleteWriterChapterService(req.writer._id, storyId, chapterId);
        if (result.error) {
            return res.status(result.statusCode || 400).json({ message: result.error });
        }
        return res.status(200).json({ ...result });
    } catch (error) {
        console.log("Error in deleteWriterChapter controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
