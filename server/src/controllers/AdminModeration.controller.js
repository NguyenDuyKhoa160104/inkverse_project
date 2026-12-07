import * as ModerationService from "../services/AdminModeration.service.js";

const sendResult = (res, result) => {
    if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
    return res.status(200).json(result);
};

const handle = (label, action) => async (req, res) => {
    try {
        return sendResult(res, await action(req));
    } catch (error) {
        console.error(`Error in ${label}:`, error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};

export const getStories = handle("admin get stories", req => ModerationService.getAdminStoriesService(req.query));
export const getStory = handle("admin get story", req => ModerationService.getAdminStoryByIdService(req.params.storyId));
export const getChapters = handle("admin get chapters", req => ModerationService.getAdminChaptersService(req.params.storyId, req.query));
export const getChapter = handle("admin get chapter", req => ModerationService.getAdminChapterByIdService(req.params.storyId, req.params.chapterId));
export const reviewStory = handle("admin review story", req => ModerationService.reviewAdminStoryService(req.admin._id, req.params.storyId, req.body || {}));
export const reviewChapter = handle("admin review chapter", req => ModerationService.reviewAdminChapterService(req.admin._id, req.params.storyId, req.params.chapterId, req.body || {}));
export const lockStory = handle("admin lock story", req => ModerationService.setAdminStoryLockService(req.params.storyId, req.body?.locked));
export const lockChapter = handle("admin lock chapter", req => ModerationService.setAdminChapterLockService(req.params.storyId, req.params.chapterId, req.body?.locked));
