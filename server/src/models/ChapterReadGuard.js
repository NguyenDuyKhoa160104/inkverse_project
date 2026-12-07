import mongoose from "mongoose";

const chapterReadGuardSchema = new mongoose.Schema({
    viewerKey: { type: String, required: true },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: "Chapter", required: true },
    lastReadAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true }
}, { timestamps: false });

chapterReadGuardSchema.index({ viewerKey: 1, chapterId: 1 }, { unique: true });
chapterReadGuardSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("ChapterReadGuard", chapterReadGuardSchema);
