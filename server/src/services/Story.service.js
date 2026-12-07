import mongoose from "mongoose";
import Story from "../models/Story.js";
import Writer from "../models/Writer.js";
import Category from "../models/Category.js";
import Chapter from "../models/Chapter.js";
import Reader from "../models/Reader.js";
import ChapterPurchase from "../models/ChapterPurchase.js";
import { XU_TO_VND } from "../constants/Topup.constant.js";
import { STORY_STATUS } from "../constants/Story.constants.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";
import { scanSubmittedContent } from "./AiModeration.service.js";
import ReaderLibrary from "../models/ReaderLibrary.js";
import { getCurrentWriterRevenuePercent } from "./RevenueShare.service.js";
import { recordChapterView } from "./WriterAnalytics.service.js";

const toSlug = (text = "") => {
    return text
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
};

const generateUniqueSlug = async (title, excludeStoryId = null) => {
    const baseSlug = toSlug(title) || "story";
    let slug = baseSlug;
    let counter = 1;

    // Ensure slug uniqueness across Story collection
    while (true) {
        const query = { slug };
        if (excludeStoryId) {
            query._id = { $ne: excludeStoryId };
        }
        const existing = await Story.exists(query);
        if (!existing) return slug;
        slug = `${baseSlug}-${counter}`;
        counter += 1;
    }
};

const formatStoryResponse = (story, chapterCount = 0) => ({
    _id: story._id,
    title: story.title,
    slug: story.slug,
    description: story.description,
    coverImage: story.coverImage,
    writer: story.writerId ? {
        _id: story.writerId._id || story.writerId,
        penName: story.writerId.penName,
        avatarUrl: story.writerId.avatarUrl
    } : null,
    categories: (story.categoryIds || [])
        .filter(category => category !== null)
        .map(category => ({
            _id: category._id,
            name: category.name,
            slug: category.slug
        })),
    chapterCount,
    status: story.status,
    isLocked: story.isLocked === true,
    reviewNote: story.reviewNote ?? null,
    reviewedBy: story.reviewedBy ?? null,
    reviewedAt: story.reviewedAt ?? null,
    isCompleted: story.isCompleted,
    accessType: story.accessType || "FREE",
    price: story.price ?? 0,
    viewCount: story.viewCount ?? 0,
    publishedAt: story.publishedAt ?? null,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt
});

export const getAllApprovedStoriesService = async () => {
    try {
        const approvedStories = await Story.find({
            status: STORY_STATUS.APPROVED
        })
            .select("title slug description coverImage writerId categoryIds isCompleted accessType price viewCount publishedAt createdAt")
            .populate({
                path: "writerId",
                select: "penName avatarUrl"
            })
            .populate({
                path: "categoryIds",
                select: "name slug"
            })
            .sort({ publishedAt: -1 })
            .lean();

        const storyIds = approvedStories.map(story => story._id);

        const chapterCounts = await Chapter.aggregate([
            {
                $match: {
                    storyId: { $in: storyIds },
                    status: CHAPTER_STATUS.APPROVED
                }
            },
            {
                $group: {
                    _id: "$storyId",
                    totalChapters: { $sum: 1 }
                }
            }
        ]);

        const chapterCountMap = new Map(
            chapterCounts.map(item => [
                item._id.toString(),
                item.totalChapters
            ])
        );

        const stories = approvedStories.map(story =>
            formatStoryResponse(story, chapterCountMap.get(story._id.toString()) || 0)
        );

        return {
            total: stories.length,
            stories
        };
    }
    catch (error) {
        console.log("Error in getAllApprovedStoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getAllStoriesService = async () => {
    try {
        const allStories = await Story.find()
            .select("title slug description coverImage writerId categoryIds status isLocked reviewNote reviewedBy reviewedAt publishedAt isCompleted accessType price viewCount createdAt updatedAt")
            .populate({
                path: "writerId",
                select: "penName avatarUrl"
            })
            .populate({
                path: "categoryIds",
                select: "name slug"
            })
            .sort({ createdAt: -1 })
            .lean();

        const storyIds = allStories.map(story => story._id);

        const chapterCounts = await Chapter.aggregate([
            {
                $match: {
                    storyId: { $in: storyIds }
                }
            },
            {
                $group: {
                    _id: "$storyId",
                    totalChapters: { $sum: 1 }
                }
            }
        ]);

        const chapterCountMap = new Map(
            chapterCounts.map(item => [
                item._id.toString(),
                item.totalChapters
            ])
        );

        const stories = allStories.map(story =>
            formatStoryResponse(story, chapterCountMap.get(story._id.toString()) || 0)
        );

        return {
            total: stories.length,
            stories
        };
    }
    catch (error) {
        console.log("Error in getAllStoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getWriterStoriesService = async (writerId, { status, search } = {}) => {
    try {
        const filter = { writerId };

        if (status !== undefined && status !== "" && !Number.isNaN(Number(status))) {
            filter.status = Number(status);
        }

        if (search && search.trim()) {
            filter.title = { $regex: search.trim(), $options: "i" };
        }

        const writerStories = await Story.find(filter)
            .select("title slug description coverImage writerId categoryIds status isLocked reviewNote reviewedBy reviewedAt publishedAt isCompleted accessType price viewCount createdAt updatedAt")
            .populate({
                path: "writerId",
                select: "penName avatarUrl"
            })
            .populate({
                path: "categoryIds",
                select: "name slug"
            })
            .sort({ updatedAt: -1 })
            .lean();

        const storyIds = writerStories.map(story => story._id);
        const chapterCounts = await Chapter.aggregate([
            {
                $match: {
                    storyId: { $in: storyIds }
                }
            },
            {
                $group: {
                    _id: "$storyId",
                    totalChapters: { $sum: 1 }
                }
            }
        ]);

        const chapterCountMap = new Map(
            chapterCounts.map(item => [item._id.toString(), item.totalChapters])
        );

        const stories = writerStories.map(story =>
            formatStoryResponse(story, chapterCountMap.get(story._id.toString()) || 0)
        );

        return {
            total: stories.length,
            stories
        };
    }
    catch (error) {
        console.log("Error in getWriterStoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getWriterStoryByIdService = async (writerId, storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findById(storyId)
            .populate({
                path: "writerId",
                select: "penName avatarUrl"
            })
            .populate({
                path: "categoryIds",
                select: "name slug"
            })
            .lean();

        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        const ownerId = story.writerId?._id?.toString() || story.writerId?.toString();
        if (ownerId !== writerId.toString()) {
            return { error: "Bạn không có quyền truy cập truyện này", statusCode: 403 };
        }

        const chapterCount = await Chapter.countDocuments({ storyId: story._id });

        return {
            story: formatStoryResponse(story, chapterCount)
        };
    }
    catch (error) {
        console.log("Error in getWriterStoryByIdService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const createWriterStoryService = async (writerId, payload) => {
    try {
        const {
            title,
            description,
            coverImage = null,
            categoryIds = [],
            isCompleted = false,
            accessType = "FREE",
            price = 0,
            submitForReview = false
        } = payload;

        if (!title || !title.trim()) {
            return { error: "Tên truyện là bắt buộc", statusCode: 400 };
        }
        if (!description || !description.trim()) {
            return { error: "Mô tả truyện là bắt buộc", statusCode: 400 };
        }

        if (!["FREE", "PAID"].includes(accessType)) {
            return { error: "Loại truy cập không hợp lệ (FREE hoặc PAID)", statusCode: 400 };
        }

        const numericPrice = Number(price) || 0;
        if (numericPrice < 0) {
            return { error: "Giá truyện không được âm", statusCode: 400 };
        }

        let validCategoryIds = [];
        if (Array.isArray(categoryIds) && categoryIds.length > 0) {
            const invalidId = categoryIds.find(id => !mongoose.Types.ObjectId.isValid(id));
            if (invalidId) {
                return { error: "Danh sách thể loại chứa ID không hợp lệ", statusCode: 400 };
            }
            const existingCategories = await Category.find({ _id: { $in: categoryIds }, isActive: true }).select("_id").lean();
            validCategoryIds = existingCategories.map(c => c._id);
        }

        const slug = await generateUniqueSlug(title);
        const initialStatus = submitForReview ? STORY_STATUS.PENDING : STORY_STATUS.DRAFT;

        const newStory = await Story.create({
            writerId,
            title: title.trim(),
            slug,
            description: description.trim(),
            coverImage: coverImage || null,
            categoryIds: validCategoryIds,
            status: initialStatus,
        ...(submitForReview ? {
            aiModeration: await scanSubmittedContent({
                title: title.trim(),
                description: description.trim()
            })
        } : {}),
            isCompleted: Boolean(isCompleted),
            accessType,
            price: accessType === "FREE" ? 0 : numericPrice
        });

        const populatedStory = await Story.findById(newStory._id)
            .populate({ path: "writerId", select: "penName avatarUrl" })
            .populate({ path: "categoryIds", select: "name slug" })
            .lean();

        return {
            message: submitForReview ? "Tạo truyện và gửi duyệt thành công" : "Tạo truyện nháp thành công",
            story: formatStoryResponse(populatedStory, 0)
        };
    }
    catch (error) {
        console.log("Error in createWriterStoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateWriterStoryService = async (writerId, storyId, payload) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findById(storyId);
        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        if (story.writerId.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền chỉnh sửa truyện này", statusCode: 403 };
        }
        if (story.isLocked) {
            return { error: "Truyện đang bị Admin khóa; bạn chưa thể chỉnh sửa", statusCode: 403 };
        }
        if (story.status === STORY_STATUS.PENDING) {
            return { error: "Truyện đang chờ duyệt nên chưa thể chỉnh sửa", statusCode: 403 };
        }

        const {
            title,
            description,
            coverImage,
            categoryIds,
            isCompleted,
            accessType,
            price
        } = payload;

        if (title !== undefined) {
            if (!title.trim()) {
                return { error: "Tên truyện không được để trống", statusCode: 400 };
            }
            if (title.trim() !== story.title) {
                story.title = title.trim();
                story.slug = await generateUniqueSlug(story.title, story._id);
            }
        }

        if (description !== undefined) {
            if (!description.trim()) {
                return { error: "Mô tả truyện không được để trống", statusCode: 400 };
            }
            story.description = description.trim();
        }

        if (coverImage !== undefined) {
            story.coverImage = coverImage || null;
        }

        if (categoryIds !== undefined) {
            if (!Array.isArray(categoryIds)) {
                return { error: "categoryIds phải là một mảng", statusCode: 400 };
            }
            const invalidId = categoryIds.find(id => !mongoose.Types.ObjectId.isValid(id));
            if (invalidId) {
                return { error: "Danh sách thể loại chứa ID không hợp lệ", statusCode: 400 };
            }
            const existingCategories = await Category.find({ _id: { $in: categoryIds }, isActive: true }).select("_id").lean();
            story.categoryIds = existingCategories.map(c => c._id);
        }

        if (isCompleted !== undefined) {
            story.isCompleted = Boolean(isCompleted);
        }

        if (accessType !== undefined) {
            if (!["FREE", "PAID"].includes(accessType)) {
                return { error: "Loại truy cập không hợp lệ (FREE hoặc PAID)", statusCode: 400 };
            }
            story.accessType = accessType;
            if (accessType === "FREE") {
                story.price = 0;
            }
        }

        if (price !== undefined && story.accessType === "PAID") {
            const numericPrice = Number(price);
            if (Number.isNaN(numericPrice) || numericPrice < 0) {
                return { error: "Giá truyện không hợp lệ", statusCode: 400 };
            }
            story.price = numericPrice;
        }

        await story.save();

        const updatedStory = await Story.findById(story._id)
            .populate({ path: "writerId", select: "penName avatarUrl" })
            .populate({ path: "categoryIds", select: "name slug" })
            .lean();

        const chapterCount = await Chapter.countDocuments({ storyId: story._id });

        return {
            message: "Cập nhật truyện thành công",
            story: formatStoryResponse(updatedStory, chapterCount)
        };
    }
    catch (error) {
        console.log("Error in updateWriterStoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateWriterStoryStatusService = async (writerId, storyId, targetStatus) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const nextStatus = Number(targetStatus);
        if (![STORY_STATUS.DRAFT, STORY_STATUS.PENDING, STORY_STATUS.APPROVED, STORY_STATUS.HIDDEN].includes(nextStatus)) {
            return { error: "Trạng thái chuyển đổi không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findById(storyId);
        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        if (story.writerId.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền thay đổi trạng thái truyện này", statusCode: 403 };
        }
        if (story.isLocked && nextStatus === STORY_STATUS.APPROVED) {
            return { error: "Truyện đang bị Admin khóa; chỉ Admin mới có thể mở khóa", statusCode: 403 };
        }

        // Validate allowed writer state transitions
        const allowedTransitions = {
            [STORY_STATUS.DRAFT]: [STORY_STATUS.PENDING],
            [STORY_STATUS.REJECTED]: [STORY_STATUS.PENDING, STORY_STATUS.DRAFT],
            [STORY_STATUS.PENDING]: [STORY_STATUS.DRAFT],
            [STORY_STATUS.APPROVED]: [STORY_STATUS.HIDDEN],
            [STORY_STATUS.HIDDEN]: [STORY_STATUS.APPROVED]
        };

        const allowedNext = allowedTransitions[story.status] || [];
        if (!allowedNext.includes(nextStatus)) {
            return {
                error: "Không thể chuyển sang trạng thái này từ trạng thái hiện tại",
                statusCode: 400
            };
        }

        story.status = nextStatus;
        if (nextStatus === STORY_STATUS.PENDING) {
            story.reviewNote = null;
            story.aiModeration = await scanSubmittedContent({
                title: story.title,
                description: story.description
            });
        }
        await story.save();

        return {
            message: "Cập nhật trạng thái truyện thành công",
            story: {
                _id: story._id,
                status: story.status
            }
        };
    }
    catch (error) {
        console.log("Error in updateWriterStoryStatusService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const deleteWriterStoryService = async (writerId, storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findById(storyId);
        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        if (story.writerId.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền xóa truyện này", statusCode: 403 };
        }
        if (story.isLocked) {
            return { error: "Truyện đang bị Admin khóa; bạn chưa thể xóa", statusCode: 403 };
        }

        await Chapter.deleteMany({ storyId: story._id });
        await Story.deleteOne({ _id: story._id });

        return {
            message: "Xóa truyện và các chương liên quan thành công"
        };
    }
    catch (error) {
        console.log("Error in deleteWriterStoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getActiveCategoriesService = async () => {
    try {
        const categories = await Category.find({ isActive: true })
            .select("name slug description")
            .sort({ name: 1 })
            .lean();

        return {
            total: categories.length,
            categories
        };
    }
    catch (error) {
        console.log("Error in getActiveCategoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getReaderStoryDetailService = async (storyId, readerId = null) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findOne({
            _id: storyId,
            status: STORY_STATUS.APPROVED
        })
            .populate({ path: "writerId", select: "penName avatarUrl bio" })
            .populate({ path: "categoryIds", select: "name slug" })
            .lean();

        if (!story) {
            return { error: "Không tìm thấy truyện hoặc truyện chưa được duyệt", statusCode: 404 };
        }

        const chapters = await Chapter.find({
            storyId: story._id,
            status: CHAPTER_STATUS.APPROVED
        })
            .select("_id chapterNumber title wordCount isFree price publishedAt")
            .sort({ chapterNumber: 1 })
            .lean();

        let purchasedSet = new Set();
        if (readerId && chapters.length > 0) {
            const purchases = await ChapterPurchase.find({
                readerId,
                storyId: story._id
            }).select("chapterId").lean();
            purchasedSet = new Set(purchases.map(p => p.chapterId.toString()));
        }

        return {
            story: formatStoryResponse(story, chapters.length),
            chapters: chapters.map(ch => ({
                ...ch,
                isPurchased: purchasedSet.has(ch._id.toString())
            }))
        };
    } catch (error) {
        console.log("Error in getReaderStoryDetailService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getReaderChapterContentService = async (storyId, chapterId, readerId = null, viewerKey = null) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId) || !mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID truyện hoặc chương không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findOne({
            _id: storyId,
            status: STORY_STATUS.APPROVED
        })
            .select("title slug writerId")
            .lean();

        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        const chapter = await Chapter.findOne({
            _id: chapterId,
            storyId,
            status: CHAPTER_STATUS.APPROVED
        }).lean();

        if (!chapter) {
            return { error: "Không tìm thấy chương truyện hoặc chương chưa được duyệt", statusCode: 404 };
        }

        // Find adjacent approved chapters for prev/next navigation
        const [prevChapter, nextChapter] = await Promise.all([
            Chapter.findOne({
                storyId,
                status: CHAPTER_STATUS.APPROVED,
                chapterNumber: { $lt: chapter.chapterNumber }
            })
                .sort({ chapterNumber: -1 })
                .select("_id chapterNumber title")
                .lean(),
            Chapter.findOne({
                storyId,
                status: CHAPTER_STATUS.APPROVED,
                chapterNumber: { $gt: chapter.chapterNumber }
            })
                .sort({ chapterNumber: 1 })
                .select("_id chapterNumber title")
                .lean()
        ]);

        const isFreeChapter = Boolean(chapter.isFree) || (chapter.price || 0) === 0;
        let isPurchased = false;
        let walletBalance = 0;

        if (readerId) {
            const reader = await Reader.findById(readerId).select("walletBalance").lean();
            walletBalance = reader?.walletBalance ?? 0;

            if (!isFreeChapter) {
                isPurchased = Boolean(await ChapterPurchase.exists({ readerId, chapterId }));
            }
        }

        if (!isFreeChapter && !isPurchased) {
            return {
                story,
                locked: true,
                walletBalance,
                message: `Chương này cần ${chapter.price} Xu để mở khóa.`,
                chapter: {
                    _id: chapter._id,
                    chapterNumber: chapter.chapterNumber,
                    title: chapter.title,
                    wordCount: chapter.wordCount,
                    isFree: false,
                    price: chapter.price,
                    content: null
                },
                prevChapterId: prevChapter?._id || null,
                nextChapterId: nextChapter?._id || null
            };
        }

        const safeViewerKey = readerId ? `reader:${readerId}` : viewerKey;
        if (safeViewerKey) {
            await recordChapterView({ readerId, storyId, chapterId, viewerKey: safeViewerKey });
        }
        if (readerId) {
            const latestChapter = await Chapter.findOne({ storyId, status: CHAPTER_STATUS.APPROVED })
                .sort({ publishedAt: -1, createdAt: -1 })
                .select("_id")
                .lean();
            if (latestChapter?._id.toString() === chapterId.toString()) {
                await ReaderLibrary.updateOne({ readerId, storyId }, { $set: { lastReadChapterId: chapterId } });
            }
        }

        return {
            story,
            locked: false,
            isPurchased,
            walletBalance,
            chapter: {
                _id: chapter._id,
                chapterNumber: chapter.chapterNumber,
                title: chapter.title,
                content: chapter.content,
                wordCount: chapter.wordCount,
                isFree: isFreeChapter,
                price: isFreeChapter ? 0 : chapter.price,
                publishedAt: chapter.publishedAt
            },
            prevChapterId: prevChapter?._id || null,
            nextChapterId: nextChapter?._id || null
        };
    } catch (error) {
        console.log("Error in getReaderChapterContentService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const purchaseChapterService = async (readerId, storyId, chapterId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId) || !mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID truyện hoặc chương không hợp lệ", statusCode: 400 };
        }

        const story = await Story.findOne({ _id: storyId, status: STORY_STATUS.APPROVED })
            .select("writerId title")
            .lean();
        if (!story) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        const chapter = await Chapter.findOne({
            _id: chapterId,
            storyId,
            status: CHAPTER_STATUS.APPROVED
        }).lean();
        if (!chapter) {
            return { error: "Không tìm thấy chương truyện", statusCode: 404 };
        }

        const isFreeChapter = Boolean(chapter.isFree) || (chapter.price || 0) === 0;
        if (isFreeChapter) {
            return { error: "Chương này miễn phí, không cần mua", statusCode: 400 };
        }

        const alreadyPurchased = await ChapterPurchase.exists({ readerId, chapterId });
        if (alreadyPurchased) {
            const reader = await Reader.findById(readerId).select("walletBalance").lean();
            return {
                message: "Bạn đã mở khóa chương này trước đó",
                walletBalance: reader?.walletBalance ?? 0
            };
        }

        const price = chapter.price || 0;
        const updatedReader = await Reader.findOneAndUpdate(
            { _id: readerId, walletBalance: { $gte: price } },
            { $inc: { walletBalance: -price } },
            { new: true }
        ).select("walletBalance").lean();

        if (!updatedReader) {
            const reader = await Reader.findById(readerId).select("walletBalance").lean();
            return {
                error: "Số dư Xu không đủ để mở khóa chương này. Vui lòng nạp thêm Xu.",
                statusCode: 400,
                walletBalance: reader?.walletBalance ?? 0,
                requiredPrice: price
            };
        }

        const writerPercent = await getCurrentWriterRevenuePercent();
        const grossVnd = price * XU_TO_VND;
        const writerShareVnd = Math.floor(grossVnd * writerPercent / 100);
        const platformShareVnd = grossVnd - writerShareVnd;
        const writerShareXu = writerShareVnd / XU_TO_VND;
        const platformShareXu = price - writerShareXu;

        await ChapterPurchase.create({
            readerId,
            storyId,
            chapterId,
            price,
            writerShareVnd,
            platformShareVnd,
            writerShareXu,
            platformShareXu,
            writerRevenueSharePercent: writerPercent,
            xuToVndRate: XU_TO_VND
        });

        // Credit writer revenue balance
        if (story.writerId) {
            await Writer.updateOne(
                { _id: story.writerId },
                { $inc: { revenueBalance: writerShareVnd } }
            );
        }

        return {
            message: `Mở khóa Chương ${chapter.chapterNumber} thành công (-${price} Xu)`,
            walletBalance: updatedReader.walletBalance
        };
    } catch (error) {
        console.log("Error in purchaseChapterService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};
