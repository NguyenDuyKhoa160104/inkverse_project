import * as InteractionService from "../services/Interaction.service.js";

const sendResult = (res, result, statusOk = 200) => {
    if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
    return res.status(statusOk).json(result);
};

// Reader
export const getStoryComments = async (req, res) => {
    const result = await InteractionService.getStoryCommentsService(req.params.storyId);
    return sendResult(res, result);
};

export const createStoryComment = async (req, res) => {
    const result = await InteractionService.createStoryCommentService(req.reader._id, req.params.storyId, req.body);
    return sendResult(res, result, 201);
};

export const deleteReaderComment = async (req, res) => {
    const result = await InteractionService.deleteReaderCommentService(req.reader._id, req.params.commentId);
    return sendResult(res, result);
};

export const getStoryReviews = async (req, res) => {
    const result = await InteractionService.getStoryReviewsService(req.params.storyId);
    return sendResult(res, result);
};

export const getChapterReviews = async (req, res) => {
    const result = await InteractionService.getChapterReviewsService(
        req.params.storyId,
        req.params.chapterId,
        req.reader?._id
    );
    return sendResult(res, result);
};

export const createChapterReview = async (req, res) => {
    const result = await InteractionService.createChapterReviewService(
        req.reader._id,
        req.params.storyId,
        req.params.chapterId,
        req.body
    );
    return sendResult(res, result, 201);
};

// Writer
export const getWriterComments = async (req, res) => {
    const result = await InteractionService.getWriterCommentsService(req.writer._id, req.query);
    return sendResult(res, result);
};

export const replyWriterComment = async (req, res) => {
    const result = await InteractionService.replyWriterCommentService(req.writer._id, req.params.commentId, req.body?.writerReply);
    return sendResult(res, result);
};

export const toggleWriterCommentVisibility = async (req, res) => {
    const result = await InteractionService.toggleWriterCommentVisibilityService(req.writer._id, req.params.commentId, req.body?.isHidden);
    return sendResult(res, result);
};

export const getWriterReviews = async (req, res) => {
    const result = await InteractionService.getWriterReviewsService(req.writer._id, req.query);
    return sendResult(res, result);
};

export const replyWriterReview = async (req, res) => {
    const result = await InteractionService.replyWriterReviewService(req.writer._id, req.params.reviewId, req.body?.writerReply);
    return sendResult(res, result);
};

export const toggleWriterReviewVisibility = async (req, res) => {
    const result = await InteractionService.toggleWriterReviewVisibilityService(req.writer._id, req.params.reviewId, req.body?.isHidden);
    return sendResult(res, result);
};
