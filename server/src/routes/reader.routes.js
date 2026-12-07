import { Router } from "express";
import * as AuthController from "../controllers/Auth.controller.js";
import * as ReaderController from "../controllers/Reader.controller.js";
import * as StroryController from "../controllers/Story.controller.js";
import * as InteractionController from "../controllers/Interaction.controller.js";
import * as WalletController from "../controllers/Wallet.controller.js";
import * as ReaderMiddleware from "../middlewares/Reader.middleware.js";

const readerRouter = Router();

// Reader Authorization
readerRouter.post('/login',
    AuthController.readerLogin
);
readerRouter.post('/register', AuthController.readerRegister);
readerRouter.get('/profile',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    ReaderController.getProfile
);
readerRouter.get('/profile/:readerId',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    ReaderController.getProfile
);

// SePay webhooks use the API key configured in the SePay dashboard.
readerRouter.post('/topups/sepay-webhook', WalletController.receiveSepayWebhook);
readerRouter.post('/topups',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.createTopupOrder
);
readerRouter.get('/topups/:orderCode',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.getTopupOrder
);

// Categories
readerRouter.get('/categories',
    StroryController.getActiveCategories
);

// Stories & Chapters
readerRouter.get('/all-aprroved-stories',
    ReaderMiddleware.ReaderAuthorize,
    StroryController.getAllAprrovedStories
);
readerRouter.get('/stories/:storyId',
    ReaderMiddleware.ReaderAuthorize,
    StroryController.getReaderStoryDetail
);
readerRouter.get('/stories/:storyId/chapters/:chapterId',
    ReaderMiddleware.ReaderAuthorize,
    StroryController.getReaderChapterContent
);
readerRouter.post('/stories/:storyId/chapters/:chapterId/purchase',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    StroryController.purchaseChapter
);

// Comments & Reviews
readerRouter.get('/stories/:storyId/comments',
    ReaderMiddleware.ReaderAuthorize,
    InteractionController.getStoryComments
);
readerRouter.post('/stories/:storyId/comments',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    InteractionController.createStoryComment
);
readerRouter.delete('/comments/:commentId',
    ReaderMiddleware.ReaderAuthorize,
    InteractionController.deleteReaderComment
);
readerRouter.get('/stories/:storyId/reviews',
    ReaderMiddleware.ReaderAuthorize,
    InteractionController.getStoryReviews
);
readerRouter.get('/stories/:storyId/chapters/:chapterId/reviews',
    ReaderMiddleware.ReaderAuthorize,
    InteractionController.getChapterReviews
);
readerRouter.post('/stories/:storyId/chapters/:chapterId/reviews',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    InteractionController.createChapterReview
);

export default readerRouter;
