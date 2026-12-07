import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Review from "../models/Review.js";
import Story from "../models/Story.js";
import Chapter from "../models/Chapter.js";
import { STORY_STATUS } from "../constants/Story.constants.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";
import { hasProhibitedCommunityLanguage } from "../constants/CommunityRules.constant.js";

// ==================== READER COMMENTS & REVIEWS ====================

export const getStoryCommentsService = async (storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const comments = await Comment.find({ storyId, isHidden: false })
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .populate({ path: "chapterId", select: "chapterNumber title" })
            .sort({ createdAt: -1 })
            .lean();

        return { total: comments.length, comments };
    } catch (error) {
        console.error("Error in getStoryCommentsService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const createStoryCommentService = async (readerId, storyId, { content, chapterId = null } = {}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }
        if (typeof content !== "string" || !content.trim()) {
            return { error: "Vui lòng nhập nội dung", statusCode: 400 };
        }
        if (hasProhibitedCommunityLanguage(content)) {
            return { error: "Bình luận chứa từ ngữ không hợp lệ", statusCode: 400 };
        }

        const storyExists = await Story.exists({ _id: storyId, status: STORY_STATUS.APPROVED });
        if (!storyExists) {
            return { error: "Không tìm thấy truyện", statusCode: 404 };
        }

        const created = await Comment.create({
            storyId,
            chapterId: chapterId && mongoose.Types.ObjectId.isValid(chapterId) ? chapterId : null,
            readerId,
            content: content.trim()
        });

        const populated = await Comment.findById(created._id)
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .populate({ path: "chapterId", select: "chapterNumber title" })
            .lean();

        return {
            message: "Gửi bình luận thành công",
            comment: populated
        };
    } catch (error) {
        console.error("Error in createStoryCommentService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const deleteReaderCommentService = async (readerId, commentId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return { error: "ID bình luận không hợp lệ", statusCode: 400 };
        }
        const deleted = await Comment.findOneAndDelete({ _id: commentId, readerId });
        if (!deleted) {
            return { error: "Không tìm thấy bình luận hoặc bạn không có quyền xóa", statusCode: 404 };
        }
        return { message: "Đã xóa bình luận" };
    } catch (error) {
        console.error("Error in deleteReaderCommentService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getStoryReviewsService = async (storyId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return { error: "ID truyện không hợp lệ", statusCode: 400 };
        }

        const reviews = await Review.find({ storyId, isHidden: false })
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .populate({ path: "chapterId", select: "chapterNumber title" })
            .sort({ createdAt: -1 })
            .lean();

        const totalReviews = reviews.length;
        const averageRating = totalReviews > 0
            ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
            : 0;

        return {
            totalReviews,
            averageRating,
            reviews
        };
    } catch (error) {
        console.error("Error in getStoryReviewsService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getChapterReviewsService = async (storyId, chapterId, readerId = null) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId) || !mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID truyện hoặc chương không hợp lệ", statusCode: 400 };
        }

        const reviews = await Review.find({ storyId, chapterId, isHidden: false })
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .sort({ createdAt: -1 })
            .lean();

        const totalReviews = reviews.length;
        const averageRating = totalReviews > 0
            ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
            : 0;

        const hasReviewed = readerId
            ? Boolean(await Review.exists({ chapterId, readerId }))
            : false;

        return {
            totalReviews,
            averageRating,
            hasReviewed,
            reviews
        };
    } catch (error) {
        console.error("Error in getChapterReviewsService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const createChapterReviewService = async (readerId, storyId, chapterId, { rating, comment = "" } = {}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(storyId) || !mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID truyện hoặc chương không hợp lệ", statusCode: 400 };
        }
        const numRating = Number(rating);
        if (Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
            return { error: "Điểm đánh giá phải từ 1 đến 5 sao", statusCode: 400 };
        }
        if (typeof comment !== "string") {
            return { error: "Nội dung đánh giá không hợp lệ", statusCode: 400 };
        }
        if (comment.trim() && hasProhibitedCommunityLanguage(comment)) {
            return { error: "Bình luận chứa từ ngữ không hợp lệ", statusCode: 400 };
        }

        const chapterExists = await Chapter.exists({
            _id: chapterId,
            storyId,
            status: CHAPTER_STATUS.APPROVED
        });
        if (!chapterExists) {
            return { error: "Không tìm thấy chương truyện đã duyệt", statusCode: 404 };
        }

        const alreadyReviewed = await Review.exists({ chapterId, readerId });
        if (alreadyReviewed) {
            return {
                error: "Bạn đã đánh giá chương này rồi. Mỗi chương chỉ được đánh giá 1 lần.",
                statusCode: 409
            };
        }

        const created = await Review.create({
            storyId,
            chapterId,
            readerId,
            rating: numRating,
            comment: comment?.trim() || ""
        });

        const review = await Review.findById(created._id)
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .lean();

        return {
            message: "Gửi đánh giá chương thành công",
            review
        };
    } catch (error) {
        if (error?.code === 11000) {
            return {
                error: "Bạn đã đánh giá chương này rồi. Mỗi chương chỉ được đánh giá 1 lần.",
                statusCode: 409
            };
        }
        console.error("Error in createChapterReviewService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

// ==================== WRITER MANAGEMENT ====================

export const getWriterCommentsService = async (writerId, { storyId, search } = {}) => {
    try {
        const stories = await Story.find({ writerId }).select("_id title").lean();
        const storyIds = stories.map(s => s._id);

        if (storyIds.length === 0) {
            return { stories: [], total: 0, comments: [] };
        }

        const filter = {
            storyId: storyId && mongoose.Types.ObjectId.isValid(storyId)
                ? storyId
                : { $in: storyIds }
        };

        if (search?.trim()) {
            filter.content = { $regex: search.trim(), $options: "i" };
        }

        const comments = await Comment.find(filter)
            .populate({ path: "storyId", select: "title" })
            .populate({ path: "chapterId", select: "chapterNumber title" })
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .sort({ createdAt: -1 })
            .lean();

        return {
            stories,
            total: comments.length,
            comments
        };
    } catch (error) {
        console.error("Error in getWriterCommentsService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const replyWriterCommentService = async (writerId, commentId, writerReply) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return { error: "ID bình luận không hợp lệ", statusCode: 400 };
        }
        if (!writerReply || !writerReply.trim()) {
            return { error: "Nội dung phản hồi không được để trống", statusCode: 400 };
        }

        const comment = await Comment.findById(commentId).populate({ path: "storyId", select: "writerId" });
        if (!comment) {
            return { error: "Không tìm thấy bình luận", statusCode: 404 };
        }
        if (comment.storyId?.writerId?.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền phản hồi bình luận này", statusCode: 403 };
        }

        comment.writerReply = writerReply.trim();
        comment.repliedAt = new Date();
        await comment.save();

        return { message: "Đã gửi phản hồi", comment };
    } catch (error) {
        console.error("Error in replyWriterCommentService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const toggleWriterCommentVisibilityService = async (writerId, commentId, isHidden) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return { error: "ID bình luận không hợp lệ", statusCode: 400 };
        }
        const comment = await Comment.findById(commentId).populate({ path: "storyId", select: "writerId" });
        if (!comment) {
            return { error: "Không tìm thấy bình luận", statusCode: 404 };
        }
        if (comment.storyId?.writerId?.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền thao tác bình luận này", statusCode: 403 };
        }

        comment.isHidden = Boolean(isHidden);
        await comment.save();

        return {
            message: comment.isHidden ? "Đã ẩn bình luận" : "Đã hiện bình luận",
            comment
        };
    } catch (error) {
        console.error("Error in toggleWriterCommentVisibilityService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getWriterReviewsService = async (writerId, { storyId } = {}) => {
    try {
        const stories = await Story.find({ writerId }).select("_id title").lean();
        const storyIds = stories.map(s => s._id);

        if (storyIds.length === 0) {
            return { stories: [], total: 0, reviews: [] };
        }

        const filter = {
            storyId: storyId && mongoose.Types.ObjectId.isValid(storyId)
                ? storyId
                : { $in: storyIds }
        };

        const reviews = await Review.find(filter)
            .populate({ path: "storyId", select: "title" })
            .populate({ path: "chapterId", select: "chapterNumber title" })
            .populate({ path: "readerId", select: "fullName avatarUrl" })
            .sort({ createdAt: -1 })
            .lean();

        return {
            stories,
            total: reviews.length,
            reviews
        };
    } catch (error) {
        console.error("Error in getWriterReviewsService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const replyWriterReviewService = async (writerId, reviewId, writerReply) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return { error: "ID đánh giá không hợp lệ", statusCode: 400 };
        }
        if (!writerReply || !writerReply.trim()) {
            return { error: "Nội dung phản hồi không được để trống", statusCode: 400 };
        }

        const review = await Review.findById(reviewId).populate({ path: "storyId", select: "writerId" });
        if (!review) {
            return { error: "Không tìm thấy đánh giá", statusCode: 404 };
        }
        if (review.storyId?.writerId?.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền phản hồi đánh giá này", statusCode: 403 };
        }

        review.writerReply = writerReply.trim();
        review.repliedAt = new Date();
        await review.save();

        return { message: "Đã gửi phản hồi đánh giá", review };
    } catch (error) {
        console.error("Error in replyWriterReviewService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const toggleWriterReviewVisibilityService = async (writerId, reviewId, isHidden) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return { error: "ID đánh giá không hợp lệ", statusCode: 400 };
        }
        const review = await Review.findById(reviewId).populate({ path: "storyId", select: "writerId" });
        if (!review) {
            return { error: "Không tìm thấy đánh giá", statusCode: 404 };
        }
        if (review.storyId?.writerId?.toString() !== writerId.toString()) {
            return { error: "Bạn không có quyền thao tác đánh giá này", statusCode: 403 };
        }

        review.isHidden = Boolean(isHidden);
        await review.save();

        return {
            message: review.isHidden ? "Đã ẩn đánh giá" : "Đã hiện đánh giá",
            review
        };
    } catch (error) {
        console.error("Error in toggleWriterReviewVisibilityService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};
