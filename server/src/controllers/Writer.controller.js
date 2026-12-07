import * as WriterService from "../services/Writer.service.js";
import * as WriterAnalyticsService from "../services/WriterAnalytics.service.js";

export const getProfile = async (req, res) => {
    try {
        const writerId = req.params.writerId || req.writer?._id;

        const result = await WriterService.getProfileService(writerId);
        if (result.error) {
            return res.status(404).json({
                message: result.error
            });
        }
        return res.status(200).json({
            message: "Lấy thông tin tác giả thành công",
            ...result
        });
    }
    catch (error) {
        console.log("Error in getProfile controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
}

export const getAnalytics = async (req, res) => {
    try {
        const result = await WriterAnalyticsService.getWriterAnalyticsService(req.writer._id, req.query.period || "week");
        if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
        return res.status(200).json(result);
    } catch (error) {
        console.error("Error loading writer analytics:", error.message);
        return res.status(500).json({ message: "Không thể tải báo cáo tác giả" });
    }
};

