import Reader from "../models/Reader.js";
import mongoose from "mongoose";
import ReaderLibrary from "../models/ReaderLibrary.js";
import Story from "../models/Story.js";
import Chapter from "../models/Chapter.js";
import { STORY_STATUS } from "../constants/Story.constants.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";

export const getProfileService= async (readerId) => {
    try {
        const reader = await Reader.findById(readerId).select("-password");
        if(!reader) {
            return { error: "Độc giả không tồn tại." };
        }
        return { reader };
    }
    catch (error) {
        console.log("Error in reader login middleware:", error);
        return { error: "Lỗi hệ thống" };
    }
}

export const getReaderLibraryService = async (readerId) => {
    try {
        const entries = await ReaderLibrary.find({ readerId })
            .sort({ updatedAt: -1 })
            .lean();
        if (!entries.length) return { stories: [] };

        const storyIds = entries.map(entry => entry.storyId);
        const stories = await Story.find({ _id: { $in: storyIds }, status: STORY_STATUS.APPROVED })
            .select("title slug description coverImage viewCount")
            .lean();
        const chapters = await Chapter.find({
            storyId: { $in: stories.map(story => story._id) },
            status: CHAPTER_STATUS.APPROVED
        })
            .select("_id storyId chapterNumber title publishedAt")
            .sort({ publishedAt: -1, createdAt: -1 })
            .lean();

        const latestChapterByStory = new Map();
        chapters.forEach(chapter => {
            const key = chapter.storyId.toString();
            if (!latestChapterByStory.has(key)) latestChapterByStory.set(key, chapter);
        });
        const entryByStory = new Map(entries.map(entry => [entry.storyId.toString(), entry]));

        return {
            stories: stories.map(story => {
                const entry = entryByStory.get(story._id.toString());
                const latestChapter = latestChapterByStory.get(story._id.toString()) || null;
                return {
                    ...story,
                    latestChapter,
                    hasNewChapter: Boolean(latestChapter && entry?.lastReadChapterId?.toString() !== latestChapter._id.toString())
                };
            }).sort((a, b) => {
                const aEntry = entryByStory.get(a._id.toString());
                const bEntry = entryByStory.get(b._id.toString());
                return new Date(bEntry?.updatedAt || 0) - new Date(aEntry?.updatedAt || 0);
            })
        };
    } catch (error) {
        console.error("Error loading reader library:", error);
        return { error: "Không thể tải Tủ sách", statusCode: 500 };
    }
};

export const saveReaderStoryService = async (readerId, storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) return { error: "ID truyện không hợp lệ", statusCode: 400 };
        const story = await Story.findOne({ _id: storyId, status: STORY_STATUS.APPROVED }).select("_id").lean();
        if (!story) return { error: "Không tìm thấy truyện đã xuất bản", statusCode: 404 };
        const latestChapter = await Chapter.findOne({ storyId, status: CHAPTER_STATUS.APPROVED })
            .sort({ publishedAt: -1, createdAt: -1 })
            .select("_id")
            .lean();
        await ReaderLibrary.updateOne(
            { readerId, storyId },
            { $setOnInsert: { readerId, storyId, lastReadChapterId: latestChapter?._id || null } },
            { upsert: true }
        );
        return { message: "Đã thêm vào Tủ sách" };
    } catch (error) {
        console.error("Error saving reader story:", error);
        return { error: "Không thể thêm truyện vào Tủ sách", statusCode: 500 };
    }
};

export const removeReaderStoryService = async (readerId, storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) return { error: "ID truyện không hợp lệ", statusCode: 400 };
        const deleted = await ReaderLibrary.findOneAndDelete({ readerId, storyId });
        if (!deleted) return { error: "Truyện không có trong Tủ sách", statusCode: 404 };
        return { message: "Đã gỡ truyện khỏi Tủ sách" };
    } catch (error) {
        console.error("Error removing reader story:", error);
        return { error: "Không thể gỡ truyện khỏi Tủ sách", statusCode: 500 };
    }
};
