import mongoose from "mongoose";
import Chapter from "../models/Chapter.js";
import Story from "../models/Story.js";
import { CHAPTER_STATUS } from "../constants/Chapter.constant.js";
import { scanSubmittedContent } from "./AiModeration.service.js";

const PAID_CHAPTER_PRICE_ERROR = "Giá bán chương trả phí tối thiểu phải từ 100 Xu trở lên và là số nguyên.";
const isValidPaidChapterPrice = (price) => Number.isInteger(price) && price >= 100;

const verifyStoryOwnership = async (writerId, storyId) => {
    if (!mongoose.Types.ObjectId.isValid(storyId)) {
        return { error: "ID truyện không hợp lệ", statusCode: 400 };
    }

    const story = await Story.findById(storyId).select("title slug writerId status").lean();
    if (!story) {
        return { error: "Không tìm thấy truyện", statusCode: 404 };
    }

    if (story.writerId.toString() !== writerId.toString()) {
        return { error: "Bạn không có quyền thao tác với truyện này", statusCode: 403 };
    }

    return { story };
};

export const getWriterChaptersByStoryService = async (writerId, storyId, { status, search } = {}) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        const filter = { storyId };
        if (status !== undefined && status !== "" && !Number.isNaN(Number(status))) {
            filter.status = Number(status);
        }
        if (search && search.trim()) {
            filter.title = { $regex: search.trim(), $options: "i" };
        }

        const chapters = await Chapter.find(filter)
            .select("storyId chapterNumber title wordCount status isFree price reviewNote publishedAt createdAt updatedAt")
            .sort({ chapterNumber: 1 })
            .lean();

        return {
            story: ownership.story,
            total: chapters.length,
            chapters
        };
    } catch (error) {
        console.log("Error in getWriterChaptersByStoryService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const getWriterChapterByIdService = async (writerId, storyId, chapterId) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID chương không hợp lệ", statusCode: 400 };
        }

        const chapter = await Chapter.findOne({ _id: chapterId, storyId }).lean();
        if (!chapter) {
            return { error: "Không tìm thấy chương truyện", statusCode: 404 };
        }

        return {
            story: ownership.story,
            chapter
        };
    } catch (error) {
        console.log("Error in getWriterChapterByIdService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const createWriterChapterService = async (writerId, storyId, payload) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        const {
            chapterNumber,
            title,
            content,
            isFree = true,
            price = 0,
            submitForReview = false
        } = payload;

        if (!title || !title.trim()) {
            return { error: "Tên chương là bắt buộc", statusCode: 400 };
        }
        if (!content || !content.trim()) {
            return { error: "Nội dung chương là bắt buộc", statusCode: 400 };
        }

        let targetNumber = Number(chapterNumber);
        if (!chapterNumber || Number.isNaN(targetNumber)) {
            const latestChapter = await Chapter.findOne({ storyId })
                .sort({ chapterNumber: -1 })
                .select("chapterNumber")
                .lean();
            targetNumber = latestChapter ? latestChapter.chapterNumber + 1 : 1;
        }

        if (targetNumber < 1) {
            return { error: "Số thứ tự chương phải lớn hơn 0", statusCode: 400 };
        }

        const existingNumber = await Chapter.exists({ storyId, chapterNumber: targetNumber });
        if (existingNumber) {
            return { error: `Chương số ${targetNumber} đã tồn tại trong truyện này`, statusCode: 400 };
        }

        const numericPrice = Number(price);
        if (!Boolean(isFree) && !isValidPaidChapterPrice(numericPrice)) {
            return { error: PAID_CHAPTER_PRICE_ERROR, statusCode: 400 };
        }

        const initialStatus = submitForReview ? CHAPTER_STATUS.PENDING : CHAPTER_STATUS.DRAFT;
        const aiModeration = submitForReview
            ? await scanSubmittedContent({ title: title.trim(), content: content.trim() })
            : undefined;

        const newChapter = await Chapter.create({
            storyId,
            chapterNumber: targetNumber,
            title: title.trim(),
            content: content.trim(),
            isFree: Boolean(isFree),
            price: isFree ? 0 : numericPrice,
            status: initialStatus,
            ...(aiModeration ? { aiModeration } : {})
        });

        return {
            message: submitForReview ? "Tạo chương và gửi duyệt thành công" : "Lưu chương nháp thành công",
            chapter: newChapter
        };
    } catch (error) {
        console.log("Error in createWriterChapterService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateWriterChapterService = async (writerId, storyId, chapterId, payload) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID chương không hợp lệ", statusCode: 400 };
        }

        const chapter = await Chapter.findOne({ _id: chapterId, storyId });
        if (!chapter) {
            return { error: "Không tìm thấy chương truyện", statusCode: 404 };
        }
        if (chapter.status === CHAPTER_STATUS.PENDING) {
            return { error: "Chương đang chờ duyệt nên chưa thể chỉnh sửa", statusCode: 403 };
        }

        const { chapterNumber, title, content, isFree, price } = payload;

        if (chapterNumber !== undefined) {
            const num = Number(chapterNumber);
            if (Number.isNaN(num) || num < 1) {
                return { error: "Số thứ tự chương phải lớn hơn 0", statusCode: 400 };
            }
            if (num !== chapter.chapterNumber) {
                const duplicate = await Chapter.exists({
                    storyId,
                    chapterNumber: num,
                    _id: { $ne: chapter._id }
                });
                if (duplicate) {
                    return { error: `Chương số ${num} đã tồn tại trong truyện này`, statusCode: 400 };
                }
                chapter.chapterNumber = num;
            }
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return { error: "Tên chương không được để trống", statusCode: 400 };
            }
            chapter.title = title.trim();
        }

        if (content !== undefined) {
            if (!content.trim()) {
                return { error: "Nội dung chương không được để trống", statusCode: 400 };
            }
            chapter.content = content.trim();
        }

        const nextIsFree = isFree === undefined ? chapter.isFree : Boolean(isFree);
        const nextPrice = price === undefined ? chapter.price : Number(price);
        if (!nextIsFree && !isValidPaidChapterPrice(nextPrice)) {
            return { error: PAID_CHAPTER_PRICE_ERROR, statusCode: 400 };
        }
        chapter.isFree = nextIsFree;
        chapter.price = nextIsFree ? 0 : nextPrice;

        await chapter.save();

        return {
            message: "Cập nhật chương thành công",
            chapter
        };
    } catch (error) {
        console.log("Error in updateWriterChapterService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const updateWriterChapterStatusService = async (writerId, storyId, chapterId, targetStatus) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID chương không hợp lệ", statusCode: 400 };
        }

        const nextStatus = Number(targetStatus);
        if (![CHAPTER_STATUS.DRAFT, CHAPTER_STATUS.PENDING, CHAPTER_STATUS.APPROVED, CHAPTER_STATUS.HIDDEN].includes(nextStatus)) {
            return { error: "Trạng thái chuyển đổi không hợp lệ", statusCode: 400 };
        }

        const chapter = await Chapter.findOne({ _id: chapterId, storyId });
        if (!chapter) {
            return { error: "Không tìm thấy chương truyện", statusCode: 404 };
        }

        if (nextStatus === CHAPTER_STATUS.PENDING && !chapter.isFree && !isValidPaidChapterPrice(chapter.price)) {
            return { error: PAID_CHAPTER_PRICE_ERROR, statusCode: 400 };
        }

        const allowedTransitions = {
            [CHAPTER_STATUS.DRAFT]: [CHAPTER_STATUS.PENDING],
            [CHAPTER_STATUS.REJECTED]: [CHAPTER_STATUS.PENDING, CHAPTER_STATUS.DRAFT],
            [CHAPTER_STATUS.PENDING]: [CHAPTER_STATUS.DRAFT],
            [CHAPTER_STATUS.APPROVED]: [CHAPTER_STATUS.HIDDEN],
            [CHAPTER_STATUS.HIDDEN]: [CHAPTER_STATUS.APPROVED]
        };

        const allowedNext = allowedTransitions[chapter.status] || [];
        if (!allowedNext.includes(nextStatus)) {
            return {
                error: "Không thể chuyển sang trạng thái này từ trạng thái hiện tại",
                statusCode: 400
            };
        }

        chapter.status = nextStatus;
        if (nextStatus === CHAPTER_STATUS.PENDING) {
            chapter.reviewNote = null;
            chapter.aiModeration = await scanSubmittedContent({
                title: chapter.title,
                content: chapter.content
            });
        }
        await chapter.save();

        return {
            message: "Cập nhật trạng thái chương thành công",
            chapter: {
                _id: chapter._id,
                status: chapter.status
            }
        };
    } catch (error) {
        console.log("Error in updateWriterChapterStatusService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};

export const deleteWriterChapterService = async (writerId, storyId, chapterId) => {
    try {
        const ownership = await verifyStoryOwnership(writerId, storyId);
        if (ownership.error) return ownership;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            return { error: "ID chương không hợp lệ", statusCode: 400 };
        }

        const deleted = await Chapter.findOneAndDelete({ _id: chapterId, storyId });
        if (!deleted) {
            return { error: "Không tìm thấy chương truyện", statusCode: 404 };
        }

        return {
            message: "Xóa chương truyện thành công"
        };
    } catch (error) {
        console.log("Error in deleteWriterChapterService:", error);
        return { error: "Lỗi hệ thống", statusCode: 500 };
    }
};
