import mongoose from "mongoose";

const revenueShareSettingSchema = new mongoose.Schema({
    key: { type: String, enum: ["default"], default: "default", unique: true },
    writerPercent: { type: Number, required: true, min: 0, max: 100 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null }
}, { timestamps: true });

export default mongoose.model("RevenueShareSetting", revenueShareSettingSchema);
