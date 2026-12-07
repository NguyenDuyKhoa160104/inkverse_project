import { Router } from "express";
import * as AuthController from "../controllers/Auth.controller.js";
import * as WriterController from "../controllers/Writer.controller.js";
import * as WriterMiddleware from "../middlewares/Writer.middleware.js";
import * as StoryController from "../controllers/Story.controller.js";
import * as ChapterController from "../controllers/Chapter.controller.js";
import * as InteractionController from "../controllers/Interaction.controller.js";

const writerRouter = Router();

// Writer Authorization
writerRouter.post('/login',
    AuthController.writerLogin
);
writerRouter.post('/register',
    AuthController.writerRegister
);
writerRouter.get('/profile/:writerId',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    WriterController.getProfile
);

// Categories for story form
writerRouter.get('/categories',
    WriterMiddleware.WriterAuthorize,
    WriterMiddleware.isWriterActive,
    StoryController.getActiveCategories
);

// Writer Stories CRUD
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
