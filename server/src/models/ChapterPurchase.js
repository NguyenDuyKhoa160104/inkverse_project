import mongoose from "mongoose";

const chapterPurchaseSchema = new mongoose.Schema({
    readerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reader",
        required: true
    },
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
    price: {
        type: Number,
        required: true,
        min: 0
    },
    writerShareVnd: {
        type: Number,
        min: 0
    },
    writerShareXu: {
        type: Number,
        min: 0
    },
    platformShareVnd: {
        type: Number,
        min: 0
    },
    platformShareXu: {
        type: Number,
        min: 0
    },
    writerRevenueSharePercent: {
        type: Number,
        min: 0,
        max: 100
    },
    xuToVndRate: {
        type: Number,
        min: 1
    }
}, { timestamps: true });

chapterPurchaseSchema.index({ readerId: 1, chapterId: 1 }, { unique: true });

export default mongoose.model("ChapterPurchase", chapterPurchaseSchema);
