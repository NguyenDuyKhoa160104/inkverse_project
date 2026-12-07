import { Router } from "express";
import * as AdminController from "../controllers/Admin.controller.js";
import * as AdminMiddleware from "../middlewares/Admin.middleware.js";
import * as AuthController from "../controllers/Auth.controller.js";
import * as AdminModerationController from "../controllers/AdminModeration.controller.js";
import * as AdminManagementController from "../controllers/AdminManagement.controller.js";

const adminRouter = Router();

// Admin Authorization
adminRouter.post('/login', AuthController.adminLogin);
adminRouter.get('/profile/:adminId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminController.profile
)

// Category Management
adminRouter.get('/categories',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.getCategories
);
adminRouter.post('/categories',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.createCategory
);
adminRouter.put('/categories/:categoryId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.updateCategory
);
adminRouter.patch('/categories/:categoryId/status',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.toggleCategoryStatus
);
adminRouter.delete('/categories/:categoryId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.deleteCategory
);

// Reader Management
adminRouter.get('/readers',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.getReaders
);
adminRouter.patch('/readers/:readerId/status',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.updateReaderStatus
);

// Writer Management
adminRouter.get('/writers',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.getWriters
);
adminRouter.patch('/writers/:writerId/status',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminManagementController.updateWriterStatus
);

// Admins can inspect all content, moderate submissions, and lock approved content.
adminRouter.get('/chapters',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.getChapters
);
adminRouter.get('/stories',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.getStories
);
adminRouter.get('/stories/:storyId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.getStory
);
adminRouter.patch('/stories/:storyId/review',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.reviewStory
);
adminRouter.patch('/stories/:storyId/lock',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.lockStory
);

adminRouter.get('/stories/:storyId/chapters',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.getChapters
);
adminRouter.get('/stories/:storyId/chapters/:chapterId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.getChapter
);
adminRouter.patch('/stories/:storyId/chapters/:chapterId/review',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.reviewChapter
);
adminRouter.patch('/stories/:storyId/chapters/:chapterId/lock',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminModerationController.lockChapter
);

export default adminRouter;
