import { Router } from "express";
import * as AdminController from "../controllers/Admin.controller.js";
import * as AdminMiddleware from "../middlewares/Admin.middleware.js";
import * as AuthController from "../controllers/Auth.controller.js";
import * as AdminModerationController from "../controllers/AdminModeration.controller.js";
import * as AdminManagementController from "../controllers/AdminManagement.controller.js";
import * as AccountProfileController from "../controllers/AccountProfile.controller.js";
import { uploadAvatarFile } from "../middlewares/AvatarUpload.middleware.js";
import * as AdminDashboardController from "../controllers/AdminDashboard.controller.js";

const adminRouter = Router();

// Admin Authorization
adminRouter.post('/login', AuthController.adminLogin);
adminRouter.get('/profile/:adminId',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminController.profile
)
adminRouter.get('/profile', AdminMiddleware.AdminAuthorize, AdminMiddleware.isAdminActive, (req, res) =>
    res.status(200).json({ admin: req.admin })
);
adminRouter.patch('/profile', AdminMiddleware.AdminAuthorize, AdminMiddleware.isAdminActive, AccountProfileController.updateAdminProfile);
adminRouter.post('/profile/avatar', AdminMiddleware.AdminAuthorize, AdminMiddleware.isAdminActive, uploadAvatarFile, AccountProfileController.uploadAdminAvatar);
adminRouter.patch('/profile/password', AdminMiddleware.AdminAuthorize, AdminMiddleware.isAdminActive, AccountProfileController.changeAdminPassword);
adminRouter.get('/session',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    (req, res) => res.status(200).json({ authenticated: true, admin: req.admin })
);
adminRouter.get('/dashboard/stats',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminDashboardController.getDashboardStats
);
adminRouter.post('/dashboard/export',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminDashboardController.exportDashboardExcel
);

// Super Admin account role management
adminRouter.get('/accounts',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminMiddleware.isSuperAdmin,
    AdminManagementController.getAccounts
);
adminRouter.patch('/accounts/role',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminMiddleware.isSuperAdmin,
    AdminManagementController.updateAccountRole
);
adminRouter.get('/revenue-share',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminMiddleware.isSuperAdmin,
    AdminManagementController.getRevenueShareSettings
);
adminRouter.patch('/revenue-share',
    AdminMiddleware.AdminAuthorize,
    AdminMiddleware.isAdminActive,
    AdminMiddleware.isSuperAdmin,
    AdminManagementController.updateRevenueShareSettings
);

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
