import Chapter from "../models/Chapter.js";
import ChapterPurchase from "../models/ChapterPurchase.js";
import ChapterReadEvent from "../models/ChapterReadEvent.js";
import ChapterReadGuard from "../models/ChapterReadGuard.js";
import ReaderLibrary from "../models/ReaderLibrary.js";
import Story from "../models/Story.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";
import { XU_TO_VND } from "../constants/Topup.constant.js";

const writerShareXuExpression = {
    $ifNull: ["$writerShareXu", {
        $divide: ["$writerShareVnd", { $ifNull: ["$xuToVndRate", XU_TO_VND] }]
    }]
};

const startOfUtcDay = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
const dayKey = (date) => date.toISOString().slice(0, 10);

export const recordChapterView = async ({ readerId = null, storyId, chapterId, viewerKey }) => {
    const now = new Date();
    const cutoff = new Date(now.getTime() - 60 * 1000);
    let counted = await ChapterReadGuard.findOneAndUpdate(
        { viewerKey, chapterId, lastReadAt: { $lte: cutoff } },
        { $set: { lastReadAt: now, expiresAt: new Date(now.getTime() + 60 * 1000) } },
        { new: true }
    ).lean();

    if (!counted) {
        const existing = await ChapterReadGuard.exists({ viewerKey, chapterId });
        if (existing) return false;
        try {
            await ChapterReadGuard.create({
                viewerKey,
                chapterId,
                lastReadAt: now,
                expiresAt: new Date(now.getTime() + 60 * 1000)
            });
        } catch (error) {
            if (error?.code === 11000) return false;
            throw error;
        }
    }

    await ChapterReadEvent.create({ viewerKey, readerId, storyId, chapterId, createdAt: now });
    await Story.updateOne({ _id: storyId }, { $inc: { viewCount: 1 } });
    return true;
};

export const getWriterAnalyticsService = async (writerId, period = "week") => {
    if (!["week", "month"].includes(period)) return { error: "Kỳ thống kê không hợp lệ", statusCode: 400 };
    try {
        const stories = await Story.find({ writerId }).select("_id viewCount").lean();
        const storyIds = stories.map(story => story._id);
        if (!storyIds.length) {
            return { totals: { reads: 0, favorites: 0, revenueXu: 0 }, chart: [], topChapters: [] };
        }

        const [favorites, revenueRows, topChapterRows] = await Promise.all([
            ReaderLibrary.countDocuments({ storyId: { $in: storyIds } }),
            ChapterPurchase.aggregate([
                { $match: { storyId: { $in: storyIds } } },
                { $group: { _id: null, total: { $sum: writerShareXuExpression } } }
            ]),
            ChapterPurchase.aggregate([
                { $match: { storyId: { $in: storyIds } } },
                {
                    $group: {
                        _id: "$chapterId",
                        storyId: { $first: "$storyId" },
                        purchaseCount: { $sum: 1 },
                        revenueXu: { $sum: writerShareXuExpression }
                    }
                },
                { $sort: { revenueXu: -1, purchaseCount: -1 } },
                { $limit: 10 },
                { $lookup: { from: Story.collection.name, localField: "storyId", foreignField: "_id", as: "story" } },
                { $lookup: { from: Chapter.collection.name, localField: "_id", foreignField: "_id", as: "chapter" } },
                { $unwind: { path: "$story", preserveNullAndEmptyArrays: true } },
                { $unwind: { path: "$chapter", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: 0,
                        storyTitle: { $ifNull: ["$story.title", "Truyện đã xóa"] },
                        chapterTitle: { $ifNull: ["$chapter.title", "Chương đã xóa"] },
                        chapterNumber: "$chapter.chapterNumber",
                        purchaseCount: 1,
                        revenueXu: 1
                    }
                }
            ])
        ]);

        const today = startOfUtcDay(new Date());
        const rangeDays = period === "week" ? 7 : 30;
        const rangeStart = new Date(today.getTime() - (rangeDays - 1) * 86400000);
        const [readRows, revenueByDay] = await Promise.all([
            ChapterReadEvent.aggregate([
                { $match: { storyId: { $in: storyIds }, createdAt: { $gte: rangeStart } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, total: { $sum: 1 } } }
            ]),
            ChapterPurchase.aggregate([
                { $match: { storyId: { $in: storyIds }, createdAt: { $gte: rangeStart } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
                        total: { $sum: writerShareXuExpression }
                    }
                }
            ])
        ]);
        const readMap = new Map(readRows.map(row => [row._id, row.total]));
        const revenueMap = new Map(revenueByDay.map(row => [row._id, row.total]));
        const chart = Array.from({ length: rangeDays }, (_, index) => {
            const date = new Date(rangeStart.getTime() + index * 86400000);
            const key = dayKey(date);
            return {
                date: key,
                label: `${String(date.getUTCDate()).padStart(2, "0")}/${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
                reads: readMap.get(key) || 0,
                revenueXu: revenueMap.get(key) || 0
            };
        });

        return {
            totals: {
                reads: stories.reduce((total, story) => total + (story.viewCount || 0), 0),
                favorites,
                revenueXu: revenueRows[0]?.total || 0
            },
            chart,
            topChapters: topChapterRows
        };
    } catch (error) {
        console.error("Error loading writer analytics:", error.message);
        return { error: "Không thể tải báo cáo tác giả", statusCode: 500 };
    }
};
