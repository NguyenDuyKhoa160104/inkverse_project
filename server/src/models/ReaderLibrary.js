import mongoose from "mongoose";

const readerLibrarySchema = new mongoose.Schema({
    readerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reader",
        required: true,
        index: true
    },
    storyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Story",
        required: true
    },
    lastReadChapterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chapter",
        default: null
    }
}, { timestamps: true });

readerLibrarySchema.index({ readerId: 1, storyId: 1 }, { unique: true });

export default mongoose.model("ReaderLibrary", readerLibrarySchema);
