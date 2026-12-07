import { createAdminDashboardWorkbook, getAdminDashboardStatsService } from "../services/AdminDashboard.service.js";

export const getDashboardStats = async (_req, res) => {
    try {
        const report = await getAdminDashboardStatsService();
        return res.status(200).json(report);
    } catch (error) {
        console.error("Error loading admin dashboard stats:", error.message);
        return res.status(500).json({ message: "Không thể tải số liệu tổng quan quản trị" });
    }
};

export const exportDashboardExcel = async (req, res) => {
    try {
        const report = req.body?.report;
        const kpiKeys = ["newUsers", "totalTopupVnd", "totalPaidXu", "pendingStories"];
        if (!report?.kpis || !kpiKeys.every(key => Number.isFinite(Number(report.kpis[key]))) || !Array.isArray(report.monthlyRevenue)) {
            return res.status(400).json({ message: "Dữ liệu báo cáo không hợp lệ" });
        }
        const workbook = createAdminDashboardWorkbook(report);
        const date = new Date().toISOString().slice(0, 10);
        res.set({
            "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "Content-Disposition": `attachment; filename="inkverse-admin-report-${date}.xlsx"`,
            "Content-Length": workbook.length
        });
        return res.status(200).send(workbook);
    } catch (error) {
        console.error("Error exporting admin dashboard report:", error.message);
        return res.status(500).json({ message: "Không thể xuất báo cáo Excel" });
    }
};
