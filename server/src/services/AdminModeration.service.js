import mongoose from "mongoose";
import Story from "../models/Story.js";
import Chapter from "../models/Chapter.js";
import { STORY_STATUS } from "../constants/Story.constants.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";

const STATUSES = [0, 1, 2, 3, 4];
const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const formatAiModeration = (result) => ({
    status: result?.status || "not_scanned",
    model: result?.model || null,
    checkedAt: result?.checkedAt || null,
    findings: Array.isArray(result?.findings) ? result.findings.map(finding => ({
        field: finding.field,
        text: finding.text,
        start: finding.start,
        end: finding.end,
        category: finding.category,
        reason: finding.reason
    })) : []
});

const invalidId = (id, label) => mongoose.Types.ObjectId.isValid(id)
    ? null
    : { error: `ID ${label} không hợp lệ`, statusCode: 400 };

const formatStory = (story, chapterCount = 0) => ({
    _id: story._id,
    title: story.title,
    slug: story.slug,
    description: story.description,
    coverImage: story.coverImage,
    writerId: story.writerId?._id || story.writerId,
    writer: story.writerId ? {
        _id: story.writerId._id || story.writerId,
        penName: story.writerId.penName,
        avatarUrl: story.writerId.avatarUrl
    } : null,
    categories: (story.categoryIds || []).filter(item => item?.name).map(item => ({
        _id: item._id,
        name: item.name,
        slug: item.slug
    })),
    chapterCount,
    status: story.status,
    isLocked: story.isLocked === true,
    reviewNote: story.reviewNote ?? null,
    aiModeration: formatAiModeration(story.aiModeration),
    reviewedBy: story.reviewedBy?._id || story.reviewedBy || null,
    reviewedByName: story.reviewedBy?.username || null,
    reviewedAt: story.reviewedAt ?? null,
    publishedAt: story.publishedAt ?? null,
    isCompleted: story.isCompleted,
    accessType: story.accessType || "FREE",
    price: story.price ?? 0,
    viewCount: story.viewCount ?? 0,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt
});

const formatChapter = (chapter, includeContent = false) => ({
    _id: chapter._id,
    storyId: chapter.storyId?._id || chapter.storyId,
    story: chapter.storyId?.title ? {
        _id: chapter.storyId._id,
        title: chapter.storyId.title,
        slug: chapter.storyId.slug,
        writer: chapter.storyId.writerId?.penName || null
    } : undefined,
    chapterNumber: chapter.chapterNumber,
    title: chapter.title,
    ...(includeContent ? { content: chapter.content } : {}),
    wordCount: chapter.wordCount,
    status: chapter.status,
    isLocked: chapter.isLocked === true,
    isFree: chapter.isFree,
    price: chapter.price,
    reviewNote: chapter.reviewNote ?? null,
    aiModeration: formatAiModeration(chapter.aiModeration),
    reviewedBy: chapter.reviewedBy?._id || chapter.reviewedBy || null,
    reviewedByName: chapter.reviewedBy?.username || null,
    reviewedAt: chapter.reviewedAt ?? null,
    publishedAt: chapter.publishedAt ?? null,
    createdAt: chapter.createdAt,
    updatedAt: chapter.updatedAt
});

const populateStory = (query) => query
    .populate({ path: "writerId", select: "penName avatarUrl" })
    .populate({ path: "categoryIds", select: "name slug" })
    .populate({ path: "reviewedBy", select: "username" });

const loadStory = async (storyId) => {
    const invalid = invalidId(storyId, "truyện");
    if (invalid) return invalid;
    const story = await Story.findById(storyId);
    return story ? { story } : { error: "Không tìm thấy truyện", statusCode: 404 };
};

export const getAdminStoriesService = async ({ status, search } = {}) => {
    try {
        const filter = {};
        if (status !== undefined && status !== "") {
            const selected = Number(status);
            if (!STATUSES.includes(selected)) return { error: "Trạng thái truyện không hợp lệ", statusCode: 400 };
            filter.status = selected;
        }
        if (search?.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };

        const stories = await populateStory(Story.find(filter))
            .sort({ status: 1, updatedAt: -1 })
            .lean();
        const storyIds = stories.map(story => story._id);
        const counts = storyIds.length ? await Chapter.aggregate([
            { $match: { storyId: { $in: storyIds } } },
            { $group: { _id: "$storyId", count: { $sum: 1 } } }
        ]) : [];
        const countMap = new Map(counts.map(item => [item._id.toString(), item.count]));
        return {
            total: stories.length,
            stories: stories.map(story => formatStory(story, countMap.get(story._id.toString()) || 0))
        };
    } catch (error) {
        console.error("Error in getAdminStoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getAdminStoryByIdService = async (storyId) => {
    try {
        const result = await loadStory(storyId);
        if (result.error) return result;
        const story = await populateStory(Story.findById(storyId)).lean();
        const chapterCount = await Chapter.countDocuments({ storyId });
        return { story: formatStory(story, chapterCount) };
    } catch (error) {
        console.error("Error in getAdminStoryByIdService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getAdminChaptersService = async (storyId, { status, search } = {}) => {
    try {
        let story = null;
        if (storyId) {
            const result = await loadStory(storyId);
            if (result.error) return result;
            story = result.story;
        }
        const filter = storyId ? { storyId } : {};
        if (status !== undefined && status !== "") {
            const selected = Number(status);
            if (!STATUSES.includes(selected)) return { error: "Trạng thái chương không hợp lệ", statusCode: 400 };
            filter.status = selected;
        }
        if (search?.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
        const chapters = await Chapter.find(filter)
            .select("storyId chapterNumber title wordCount status isLocked isFree price reviewNote aiModeration reviewedBy reviewedAt publishedAt createdAt updatedAt")
            .populate({
                path: "storyId",
                select: "title slug writerId",
                populate: { path: "writerId", select: "penName" }
            })
            .populate({ path: "reviewedBy", select: "username" })
            .sort(storyId ? { chapterNumber: 1 } : { status: 1, updatedAt: -1 })
            .lean();
        return {
            total: chapters.length,
            ...(story ? { story: { _id: story._id, title: story.title } } : {}),
            chapters: chapters.map(chapter => formatChapter(chapter))
        };
    } catch (error) {
        console.error("Error in getAdminChaptersService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getAdminChapterByIdService = async (storyId, chapterId) => {
    try {
        const storyResult = await loadStory(storyId);
        if (storyResult.error) return storyResult;
        const invalid = invalidId(chapterId, "chương");
        if (invalid) return invalid;
        const chapter = await Chapter.findOne({ _id: chapterId, storyId })
            .populate({
                path: "storyId",
                select: "title slug writerId",
                populate: { path: "writerId", select: "penName" }
            })
            .populate({ path: "reviewedBy", select: "username" })
            .lean();
        if (!chapter) return { error: "Không tìm thấy chương", statusCode: 404 };
        return { chapter: formatChapter(chapter, true) };
    } catch (error) {
        console.error("Error in getAdminChapterByIdService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const reviewAdminStoryService = async (adminId, storyId, { decision, note } = {}) => {
    try {
        const result = await loadStory(storyId);
        if (result.error) return result;
        const { story } = result;
        if (story.status !== STORY_STATUS.PENDING) return { error: "Chỉ có thể duyệt truyện đang chờ duyệt", statusCode: 409 };
        if (!["approve", "reject"].includes(decision)) return { error: "Quyết định không hợp lệ", statusCode: 400 };
        if (decision === "reject" && (typeof note !== "string" || !note.trim())) {
            return { error: "Vui lòng nhập lý do từ chối", statusCode: 400 };
        }
        story.status = decision === "approve" ? STORY_STATUS.APPROVED : STORY_STATUS.REJECTED;
        story.reviewNote = decision === "reject" ? note.trim() : null;
        story.reviewedBy = adminId;
        story.reviewedAt = new Date();
        story.publishedAt = decision === "approve" ? new Date() : null;
        await story.save();
        return { message: decision === "approve" ? "Đã xuất bản truyện" : "Đã từ chối truyện" };
    } catch (error) {
        console.error("Error in reviewAdminStoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const reviewAdminChapterService = async (adminId, storyId, chapterId, { decision, note } = {}) => {
    try {
        const storyResult = await loadStory(storyId);
        if (storyResult.error) return storyResult;
        const invalid = invalidId(chapterId, "chương");
        if (invalid) return invalid;
        const chapter = await Chapter.findOne({ _id: chapterId, storyId });
        if (!chapter) return { error: "Không tìm thấy chương", statusCode: 404 };
        if (chapter.status !== CHAPTER_STATUS.PENDING) return { error: "Chỉ có thể duyệt chương đang chờ duyệt", statusCode: 409 };
        if (!["approve", "reject"].includes(decision)) return { error: "Quyết định không hợp lệ", statusCode: 400 };
        if (decision === "reject" && (typeof note !== "string" || !note.trim())) {
            return { error: "Vui lòng nhập lý do từ chối", statusCode: 400 };
        }
        chapter.status = decision === "approve" ? CHAPTER_STATUS.APPROVED : CHAPTER_STATUS.REJECTED;
        chapter.reviewNote = decision === "reject" ? note.trim() : null;
        chapter.reviewedBy = adminId;
        chapter.reviewedAt = new Date();
        chapter.publishedAt = decision === "approve" ? new Date() : null;
        await chapter.save();
        return { message: decision === "approve" ? "Đã xuất bản chương" : "Đã từ chối chương" };
    } catch (error) {
        console.error("Error in reviewAdminChapterService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

const setLockStatus = async (Model, idFilter, locked, statusValues, label) => {
    if (typeof locked !== "boolean") return { error: "locked phải là giá trị boolean", statusCode: 400 };
    const item = await Model.findOne(idFilter);
    if (!item) return { error: `Không tìm thấy ${label}`, statusCode: 404 };
    if (locked && ![statusValues.APPROVED, statusValues.HIDDEN].includes(item.status)) {
        return {
            error: `Chỉ có thể khóa ${label} đã duyệt hoặc đang ẩn`,
            statusCode: 409
        };
    }
    if (!locked && (!item.isLocked || item.status !== statusValues.HIDDEN)) {
        return { error: `${label} không bị admin khóa`, statusCode: 409 };
    }
    item.isLocked = locked;
    item.status = locked ? statusValues.HIDDEN : statusValues.APPROVED;
    await item.save();
    return { message: locked ? `Đã khóa ${label}` : `Đã mở khóa ${label}` };
};

export const setAdminStoryLockService = async (storyId, locked) => {
    try {
        const invalid = invalidId(storyId, "truyện");
        if (invalid) return invalid;
        return await setLockStatus(Story, { _id: storyId }, locked, STORY_STATUS, "truyện");
    } catch (error) {
        console.error("Error in setAdminStoryLockService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const setAdminChapterLockService = async (storyId, chapterId, locked) => {
    try {
        const invalidStory = invalidId(storyId, "truyện");
        if (invalidStory) return invalidStory;
        const invalidChapter = invalidId(chapterId, "chương");
        if (invalidChapter) return invalidChapter;
        return await setLockStatus(Chapter, { _id: chapterId, storyId }, locked, CHAPTER_STATUS, "chương");
    } catch (error) {
        console.error("Error in setAdminChapterLockService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};
