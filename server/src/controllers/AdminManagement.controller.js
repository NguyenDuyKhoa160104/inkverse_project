import * as AdminManagementService from "../services/AdminManagement.service.js";
import * as AccountRoleService from "../services/AccountRole.service.js";
import * as RevenueShareService from "../services/RevenueShare.service.js";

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

export const getAccounts = handle("admin get accounts", () => AccountRoleService.getAdminAccountsService());
export const updateAccountRole = handle("admin update account role", req =>
    AccountRoleService.updateAccountRoleService(req.body, req.admin)
);
export const getRevenueShareSettings = handle("admin get revenue share settings", () => RevenueShareService.getRevenueShareSettingsService());
export const updateRevenueShareSettings = handle("admin update revenue share settings", req =>
    RevenueShareService.updateRevenueShareSettingsService(req.admin._id, req.body?.writerPercent)
);

// Categories
export const getCategories = handle("admin get categories", req => AdminManagementService.getAdminCategoriesService(req.query));
export const createCategory = async (req, res) => {
    try {
        const result = await AdminManagementService.createAdminCategoryService(req.body);
        if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
        return res.status(201).json(result);
    } catch (error) {
        console.error("Error in admin create category:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const updateCategory = handle("admin update category", req => AdminManagementService.updateAdminCategoryService(req.params.categoryId, req.body));
export const toggleCategoryStatus = handle("admin toggle category status", req => AdminManagementService.toggleAdminCategoryStatusService(req.params.categoryId, req.body?.isActive));
export const deleteCategory = handle("admin delete category", req => AdminManagementService.deleteAdminCategoryService(req.params.categoryId));

// Writers
export const getWriters = handle("admin get writers", req => AdminManagementService.getAdminWritersService(req.query));
export const updateWriterStatus = handle("admin update writer status", req => AdminManagementService.updateAdminWriterStatusService(req.params.writerId, req.body));

// Readers
export const getReaders = handle("admin get readers", req => AdminManagementService.getAdminReadersService(req.query));
export const updateReaderStatus = handle("admin update reader status", req => AdminManagementService.updateAdminReaderStatusService(req.params.readerId, req.body));
