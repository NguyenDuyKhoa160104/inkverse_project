import mongoose from "mongoose";

const chapterReadEventSchema = new mongoose.Schema({
    viewerKey: { type: String, required: true },
    readerId: { type: mongoose.Schema.Types.ObjectId, ref: "Reader", default: null },
    storyId: { type: mongoose.Schema.Types.ObjectId, ref: "Story", required: true, index: true },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: "Chapter", required: true, index: true },
    createdAt: { type: Date, default: Date.now, index: true }
}, { versionKey: false });

chapterReadEventSchema.index({ storyId:  1, createdAt: -1 });

export default mongoose.model("ChapterReadEvent", chapterReadEventSchema);
