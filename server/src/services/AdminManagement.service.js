import mongoose from "mongoose";
import Category from "../models/Category.js";
import Story from "../models/Story.js";
import Writer from "../models/Writer.js";
import Reader from "../models/Reader.js";
import { WRITER_ISACTIVE } from "../constants/Writer.constant.js";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";
import { getLockUntil, reactivateExpiredAccountLocks } from "./AccountLock.service.js";

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const LOCK_DURATIONS = new Set(["3d", "7d", "permanent"]);

const toSlug = (text = "") => {
    return text
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
};

// ==================== CATEGORY MANAGEMENT ====================

export const getAdminCategoriesService = async ({ search, isActive } = {}) => {
    try {
        const filter = {};
        if (search?.trim()) {
            filter.name = { $regex: escapeRegex(search.trim()), $options: "i" };
        }
        if (isActive === "true" || isActive === "false") {
            filter.isActive = isActive === "true";
        }

        const categories = await Category.find(filter).sort({ createdAt: -1 }).lean();

        const storyCounts = await Story.aggregate([
            { $unwind: "$categoryIds" },
            { $group: { _id: "$categoryIds", count: { $sum: 1 } } }
        ]);
        const countMap = new Map(storyCounts.map(item => [item._id.toString(), item.count]));

        return {
            total: categories.length,
            categories: categories.map(cat => ({
                ...cat,
                storyCount: countMap.get(cat._id.toString()) || 0
            }))
        };
    } catch (error) {
        console.error("Error in getAdminCategoriesService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const createAdminCategoryService = async ({ name, description = null, isActive = true } = {}) => {
    try {
        if (!name || !name.trim()) {
            return { error: "Tên thể loại là bắt buộc", statusCode: 400 };
        }

        const trimmedName = name.trim();
        const slug = toSlug(trimmedName) || `category-${Date.now()}`;

        const existing = await Category.findOne({
            $or: [{ name: trimmedName }, { slug }]
        }).lean();

        if (existing) {
            return { error: "Thể loại hoặc đường dẫn slug đã tồn tại", statusCode: 409 };
        }

        const category = await Category.create({
            name: trimmedName,
            slug,
            description: description?.trim() || null,
            isActive: Boolean(isActive)
        });

        return {
            message: "Tạo thể loại thành công",
            category
        };
    } catch (error) {
        console.error("Error in createAdminCategoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateAdminCategoryService = async (categoryId, { name, description, isActive } = {}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return { error: "ID thể loại không hợp lệ", statusCode: 400 };
        }

        const category = await Category.findById(categoryId);
        if (!category) {
            return { error: "Không tìm thấy thể loại", statusCode: 404 };
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return { error: "Tên thể loại không được để trống", statusCode: 400 };
            }
            const trimmedName = name.trim();
            const newSlug = toSlug(trimmedName) || category.slug;

            const duplicate = await Category.exists({
                _id: { $ne: categoryId },
                $or: [{ name: trimmedName }, { slug: newSlug }]
            });
            if (duplicate) {
                return { error: "Tên thể loại hoặc slug đã tồn tại", statusCode: 409 };
            }

            category.name = trimmedName;
            category.slug = newSlug;
        }

        if (description !== undefined) {
            category.description = description?.trim() || null;
        }

        if (isActive !== undefined) {
            category.isActive = Boolean(isActive);
        }

        await category.save();

        return {
            message: "Cập nhật thể loại thành công",
            category
        };
    } catch (error) {
        console.error("Error in updateAdminCategoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const toggleAdminCategoryStatusService = async (categoryId, isActive) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return { error: "ID thể loại không hợp lệ", statusCode: 400 };
        }
        if (typeof isActive !== "boolean") {
            return { error: "isActive phải là giá trị boolean", statusCode: 400 };
        }

        const category = await Category.findByIdAndUpdate(
            categoryId,
            { isActive },
            { new: true }
        ).lean();

        if (!category) {
            return { error: "Không tìm thấy thể loại", statusCode: 404 };
        }

        return {
            message: isActive ? "Đã kích hoạt thể loại" : "Đã ẩn thể loại",
            category
        };
    } catch (error) {
        console.error("Error in toggleAdminCategoryStatusService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const deleteAdminCategoryService = async (categoryId) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return { error: "ID thể loại không hợp lệ", statusCode: 400 };
        }

        const inUseCount = await Story.countDocuments({ categoryIds: categoryId });
        if (inUseCount > 0) {
            return {
                error: `Không thể xóa vì đang có ${inUseCount} truyện thuộc thể loại này`,
                statusCode: 409
            };
        }

        const deleted = await Category.findByIdAndDelete(categoryId);
        if (!deleted) {
            return { error: "Không tìm thấy thể loại", statusCode: 404 };
        }

        return { message: "Xóa thể loại thành công" };
    } catch (error) {
        console.error("Error in deleteAdminCategoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

// ==================== WRITER MANAGEMENT ====================

export const getAdminWritersService = async ({ search, isActive } = {}) => {
    try {
        await reactivateExpiredAccountLocks();
        const filter = {};
        if (isActive !== undefined && isActive !== "" && !Number.isNaN(Number(isActive))) {
            filter.isActive = Number(isActive);
        }
        if (search?.trim()) {
            const regex = { $regex: escapeRegex(search.trim()), $options: "i" };
            filter.$or = [{ penName: regex }, { email: regex }];
        }

        const allWriters = await Writer.find(filter)
            .select("-password -sessionVersion")
            .sort({ createdAt: -1 })
            .lean();
        const writers = allWriters.filter(writer => !writer.accountRole || writer.accountRole === "writer");

        const writerIds = writers.map(w => w._id);
        const storyCounts = writerIds.length ? await Story.aggregate([
            { $match: { writerId: { $in: writerIds } } },
            { $group: { _id: "$writerId", count: { $sum: 1 } } }
        ]) : [];
        const countMap = new Map(storyCounts.map(item => [item._id.toString(), item.count]));

        return {
            total: writers.length,
            writers: writers.map(w => ({
                ...w,
                storyCount: countMap.get(w._id.toString()) || 0
            }))
        };
    } catch (error) {
        console.error("Error in getAdminWritersService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateAdminWriterStatusService = async (writerId, { isActive, banReason = null, duration } = {}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(writerId)) {
            return { error: "ID tác giả không hợp lệ", statusCode: 400 };
        }
        const statusVal = Number(isActive);
        if (![WRITER_ISACTIVE.INACTIVE, WRITER_ISACTIVE.ACTIVE, WRITER_ISACTIVE.BANNED].includes(statusVal)) {
            return { error: "Trạng thái tác giả không hợp lệ", statusCode: 400 };
        }

        let updatePayload;
        if (statusVal === WRITER_ISACTIVE.ACTIVE) {
            updatePayload = { isActive: WRITER_ISACTIVE.ACTIVE, banReason: null, banUntil: null };
        } else {
            const reason = typeof banReason === "string" ? banReason.trim() : "";
            const lockDuration = statusVal === WRITER_ISACTIVE.BANNED ? "permanent" : duration;
            if (!reason) {
                return { error: "Vui lòng nhập lý do khóa tài khoản", statusCode: 400 };
            }
            if (!LOCK_DURATIONS.has(lockDuration)) {
                return { error: "Thời hạn khóa không hợp lệ", statusCode: 400 };
            }
            updatePayload = {
                isActive: lockDuration === "permanent" ? WRITER_ISACTIVE.BANNED : WRITER_ISACTIVE.INACTIVE,
                banReason: reason,
                banUntil: getLockUntil(lockDuration)
            };
        }

        const updateOperation = statusVal === WRITER_ISACTIVE.ACTIVE
            ? { $set: updatePayload }
            : { $set: updatePayload, $inc: { sessionVersion: 1 } };
        const writer = await Writer.findByIdAndUpdate(
            writerId,
            updateOperation,
            { new: true }
        ).select("-password -sessionVersion").lean();

        if (!writer) {
            return { error: "Không tìm thấy tác giả", statusCode: 404 };
        }

        return {
            message: "Cập nhật trạng thái tác giả thành công",
            writer
        };
    } catch (error) {
        console.error("Error in updateAdminWriterStatusService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

// ==================== READER MANAGEMENT ====================

const formatReader = (reader) => {
    const {
        avatarUrl,
        walletBalance,
        banReason,
        banUntil,
        ...readerData
    } = reader;
    delete readerData.pendingTopupCredits;
    delete readerData.sessionVersion;

    return {
        ...readerData,
        avatarUrl: avatarUrl ?? null,
        walletBalance: walletBalance ?? 0,
        banReason: banReason ?? null,
        banUntil: banUntil ?? null
    };
};

export const getAdminReadersService = async ({ search, isActive } = {}) => {
    try {
        await reactivateExpiredAccountLocks();
        const filter = {};
        if (isActive !== undefined && isActive !== "" && !Number.isNaN(Number(isActive))) {
            filter.isActive = Number(isActive);
        }
        if (search?.trim()) {
            const regex = { $regex: escapeRegex(search.trim()), $options: "i" };
            filter.$or = [{ fullName: regex }, { email: regex }];
        }

        const allReaders = await Reader.find(filter)
            .select("-password -sessionVersion")
            .sort({ createdAt: -1 })
            .lean();
        const readers = allReaders.filter(reader => !reader.accountRole || reader.accountRole === "reader");

        return {
            total: readers.length,
            readers: readers.map(formatReader)
        };
    } catch (error) {
        console.error("Error in getAdminReadersService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateAdminReaderStatusService = async (readerId, { isActive, banReason = null, duration } = {}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(readerId)) {
            return { error: "ID độc giả không hợp lệ", statusCode: 400 };
        }
        const statusVal = Number(isActive);
        if (![READER_ISACTIVE.INACTIVE, READER_ISACTIVE.ACTIVE].includes(statusVal)) {
            return { error: "Trạng thái độc giả không hợp lệ", statusCode: 400 };
        }

        let updatePayload;
        if (statusVal === READER_ISACTIVE.ACTIVE) {
            updatePayload = { isActive: READER_ISACTIVE.ACTIVE, banReason: null, banUntil: null };
        } else {
            const reason = typeof banReason === "string" ? banReason.trim() : "";
            if (!reason) {
                return { error: "Vui lòng nhập lý do khóa tài khoản", statusCode: 400 };
            }
            if (!LOCK_DURATIONS.has(duration)) {
                return { error: "Thời hạn khóa không hợp lệ", statusCode: 400 };
            }
            updatePayload = {
                isActive: READER_ISACTIVE.INACTIVE,
                banReason: reason,
                banUntil: getLockUntil(duration)
            };
        }

        const updateOperation = statusVal === READER_ISACTIVE.ACTIVE
            ? { $set: updatePayload }
            : { $set: updatePayload, $inc: { sessionVersion: 1 } };
        const reader = await Reader.findByIdAndUpdate(
            readerId,
            updateOperation,
            { new: true }
        ).select("-password -sessionVersion").lean();

        if (!reader) {
            return { error: "Không tìm thấy độc giả", statusCode: 404 };
        }

        return {
            message: statusVal === READER_ISACTIVE.ACTIVE ? "Đã mở khóa tài khoản độc giả" : "Đã khóa tài khoản độc giả",
            reader: formatReader(reader)
        };
    } catch (error) {
        console.error("Error in updateAdminReaderStatusService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};
