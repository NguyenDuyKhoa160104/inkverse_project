import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    storyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Story",
        required: true
    },
    chapterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chapter",
        required: true
    },
    readerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reader",
        required: true
    },
    rating: {
        type: Number,
        required: [true, "Điểm đánh giá là bắt buộc"],
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        default: "",
        trim: true,
        maxlength: [1000, "Đánh giá tối đa 1000 ký tự"]
    },
    writerReply: {
        type: String,
        default: null,
        trim: true
    },
    repliedAt: {
        type: Date,
        default: null
    },
    isHidden: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Each reader can review a specific chapter only once
reviewSchema.index({ chapterId: 1, readerId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
