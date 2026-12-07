import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    storyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Story",
        required: true
    },
    chapterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chapter",
        default: null
    },
    readerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reader",
        required: true
    },
    content: {
        type: String,
        required: [true, "Nội dung bình luận là bắt buộc"],
        trim: true,
        maxlength: [1000, "Bình luận tối đa 1000 ký tự"]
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

export default mongoose.model("Comment", commentSchema);
