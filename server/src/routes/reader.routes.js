import { Router } from "express";
import * as AuthController from "../controllers/Auth.controller.js";
import * as ReaderController from "../controllers/Reader.controller.js";
import * as StroryController from "../controllers/Story.controller.js";
import * as InteractionController from "../controllers/Interaction.controller.js";
import * as WalletController from "../controllers/Wallet.controller.js";
import * as ReaderMiddleware from "../middlewares/Reader.middleware.js";
import * as AccountProfileController from "../controllers/AccountProfile.controller.js";
import { uploadAvatarFile } from "../middlewares/AvatarUpload.middleware.js";

const readerRouter = Router();

// Reader Authorization
readerRouter.post('/login',
    AuthController.readerLogin
);
readerRouter.get('/session', ReaderMiddleware.ReaderAuthorize, (req, res) =>
    res.status(200).json({ authenticated: true, reader: req.reader })
);
readerRouter.post('/register', AuthController.readerRegister);
readerRouter.post('/password/forgot/:accountType', AuthController.requestPasswordReset);
readerRouter.post('/password/reset/:accountType', AuthController.resetPassword);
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
readerRouter.patch('/profile', ReaderMiddleware.ReaderAuthorize, ReaderMiddleware.isReaderActive, AccountProfileController.updateReaderProfile);
readerRouter.post('/profile/avatar', ReaderMiddleware.ReaderAuthorize, ReaderMiddleware.isReaderActive, uploadAvatarFile, AccountProfileController.uploadReaderAvatar);
readerRouter.patch('/profile/password', ReaderMiddleware.ReaderAuthorize, ReaderMiddleware.isReaderActive, AccountProfileController.changeReaderPassword);
readerRouter.get('/library',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    ReaderController.getLibrary
);
readerRouter.post('/library/:storyId',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    ReaderController.saveLibraryStory
);
readerRouter.delete('/library/:storyId',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    ReaderController.removeLibraryStory
);

// SePay webhooks use the API key configured in the SePay dashboard.
readerRouter.post('/topups/sepay-webhook', WalletController.receiveSepayWebhook);
readerRouter.get('/topups/sepay-webhook', (req, res) => {
    res.set('Allow', 'POST');
    return res.status(405).json({ message: 'SePay webhook chỉ nhận POST kèm API Key.' });
});
readerRouter.post('/topups',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.createTopupOrder
);
readerRouter.get('/transactions',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.getReaderTransactions
);
readerRouter.get('/topups',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.getTopupHistory
);
readerRouter.patch('/topups/:orderCode/cancel',
    ReaderMiddleware.ReaderAuthorize,
    ReaderMiddleware.isReaderActive,
    WalletController.cancelTopupOrder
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
    ReaderMiddleware.ReaderOptionalAuthorize,
    StroryController.getAllAprrovedStories
);
readerRouter.get('/stories/:storyId',
    ReaderMiddleware.ReaderOptionalAuthorize,
    StroryController.getReaderStoryDetail
);
readerRouter.get('/stories/:storyId/chapters/:chapterId',
    ReaderMiddleware.ReaderOptionalAuthorize,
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
