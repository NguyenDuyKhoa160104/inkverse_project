import RevenueShareSetting from "../models/RevenueShareSetting.js";

const FALLBACK_PERCENT = 80;

export const getCurrentWriterRevenuePercent = async () => {
    const setting = await RevenueShareSetting.findOne({ key: "default" }).select("writerPercent").lean();
    if (setting && Number.isFinite(setting.writerPercent)) return setting.writerPercent;
    const configured = Number(process.env.WRITER_REVENUE_PERCENT ?? FALLBACK_PERCENT);
    return Number.isFinite(configured) && configured >= 0 && configured <= 100
        ? configured
        : FALLBACK_PERCENT;
};

export const getRevenueShareSettingsService = async () => {
    try {
        const setting = await RevenueShareSetting.findOne({ key: "default" }).lean();
        const writerPercent = setting?.writerPercent ?? await getCurrentWriterRevenuePercent();
        return {
            writerPercent,
            platformPercent: 100 - writerPercent,
            updatedAt: setting?.updatedAt || null
        };
    } catch (error) {
        console.error("Could not load revenue share settings:", error.message);
        return { error: "Không thể tải cấu hình chia sẻ doanh thu", statusCode: 500 };
    }
};

export const updateRevenueShareSettingsService = async (adminId, value) => {
    const writerPercent = Number(value);
    if (!Number.isFinite(writerPercent) || writerPercent < 0 || writerPercent > 100) {
        return { error: "Tỷ lệ phần trăm phải nằm trong khoảng từ 0 đến 100%", statusCode: 400 };
    }
    try {
        const setting = await RevenueShareSetting.findOneAndUpdate(
            { key: "default" },
            { $set: { writerPercent, updatedBy: adminId }, $setOnInsert: { key: "default" } },
            { new: true, upsert: true, runValidators: true }
        ).lean();
        return {
            message: "Lưu thiết lập thành công",
            writerPercent: setting.writerPercent,
            platformPercent: 100 - setting.writerPercent,
            updatedAt: setting.updatedAt
        };
    } catch (error) {
        console.error("Could not save revenue share settings:", error.message);
        return { error: "Không thể lưu cấu hình chia sẻ doanh thu", statusCode: 500 };
    }
};
