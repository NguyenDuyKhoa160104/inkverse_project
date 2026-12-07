import { Router } from "express";
import * as AuthController from "../controllers/Auth.controller.js";
import * as WriterController from "../controllers/Writer.controller.js";
import * as WriterMiddleware from "../middlewares/Writer.middleware.js";
import * as StoryController from "../controllers/Story.controller.js";
import * as ChapterController from "../controllers/Chapter.controller.js";
import * as InteractionController from "../controllers/Interaction.controller.js";
import { uploadStoryCoverFile } from "../middlewares/StoryCoverUpload.middleware.js";
import * as AccountProfileController from "../controllers/AccountProfile.controller.js";
import { uploadAvatarFile } from "../middlewares/AvatarUpload.middleware.js";

const writerRouter = Router();

// Writer Authorization
writerRouter.post('/login',
    AuthController.writerLogin
);
writerRouter.get('/session', WriterMiddleware.WriterAuthorize, (req, res) =>
    res.status(200).json({ authenticated: true, writer: req.writer })
);
writerRouter.post('/register',
    AuthController.writerRegister
);
writerRouter.post('/password/forgot/:accountType', AuthController.requestPasswordReset);
writerRouter.post('/password/reset/:accountType', AuthController.resetPassword);
writerRouter.get('/profile/:writerId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    WriterController.getProfile
);
writerRouter.get('/profile', WriterMiddleware.WriterAuthorize, WriterMiddleware.isWriterActive, WriterController.getProfile);
writerRouter.get('/analytics', WriterMiddleware.WriterAuthorize, WriterMiddleware.isWriterActive, WriterController.getAnalytics);
writerRouter.patch('/profile', WriterMiddleware.WriterAuthorize, WriterMiddleware.isWriterActive, AccountProfileController.updateWriterProfile);
writerRouter.post('/profile/avatar', WriterMiddleware.WriterAuthorize, WriterMiddleware.isWriterActive, uploadAvatarFile, AccountProfileController.uploadWriterAvatar);
writerRouter.patch('/profile/password', WriterMiddleware.WriterAuthorize, WriterMiddleware.isWriterActive, AccountProfileController.changeWriterPassword);

// Categories for story form
writerRouter.get('/categories',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.getActiveCategories
);

// Writer Stories CRUD
writerRouter.post('/stories/cover',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    uploadStoryCoverFile,
    StoryController.uploadWriterStoryCover
);
writerRouter.get('/stories',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.getWriterStories
);
writerRouter.get('/stories/:storyId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.getWriterStoryById
);
writerRouter.post('/stories',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.createWriterStory
);
writerRouter.put('/stories/:storyId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.updateWriterStory
);
writerRouter.patch('/stories/:storyId/status',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.updateWriterStoryStatus
);
writerRouter.delete('/stories/:storyId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.deleteWriterStory
);

// Writer Chapters CRUD
writerRouter.get('/stories/:storyId/chapters',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.getWriterChapters
);
writerRouter.get('/stories/:storyId/chapters/:chapterId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.getWriterChapterById
);
writerRouter.post('/stories/:storyId/chapters',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.createWriterChapter
);
writerRouter.put('/stories/:storyId/chapters/:chapterId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.updateWriterChapter
);
writerRouter.patch('/stories/:storyId/chapters/:chapterId/status',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.updateWriterChapterStatus
);
writerRouter.delete('/stories/:storyId/chapters/:chapterId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    ChapterController.deleteWriterChapter
);

// Writer Comments & Reviews Management
writerRouter.get('/comments',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.getWriterComments
);
writerRouter.patch('/comments/:commentId/reply',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.replyWriterComment
);
writerRouter.patch('/comments/:commentId/visibility',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.toggleWriterCommentVisibility
);

writerRouter.get('/reviews',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.getWriterReviews
);
writerRouter.patch('/reviews/:reviewId/reply',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.replyWriterReview
);
writerRouter.patch('/reviews/:reviewId/visibility',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    InteractionController.toggleWriterReviewVisibility
);

export default writerRouter;
