import mongoose from "mongoose";
import { TOPUP_ORDER_STATUS } from "../constants/Topup.constant.js";

const topupOrderSchema = new mongoose.Schema({
    readerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reader",
        required: true,
        index: true
    },
    packageId: {
        type: String,
        required: true
    },
    orderCode: {
        type: String,
        required: true,
        unique: true
    },
    amountVnd: {
        type: Number,
        required: true,
        min: 1
    },
    bankCode: {
        type: String,
        required: true
    },
    bankAccountNumber: {
        type: String,
        required: true
    },
    xuAmount: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: Object.values(TOPUP_ORDER_STATUS),
        default: TOPUP_ORDER_STATUS.PENDING,
        index: true
    },
    sepayTransactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    paidAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

export default mongoose.model("TopupOrder", topupOrderSchema);
