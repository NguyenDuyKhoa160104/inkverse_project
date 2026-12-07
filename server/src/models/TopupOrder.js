import mongoose from "mongoose";
import { TOPUP_ORDER_STATUS, TOPUP_PAYMENT_METHOD, TOPUP_PAYMENT_PROVIDER } from "../constants/Topup.constant.js";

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
        default: null
    },
    bankAccountNumber: {
        type: String,
        default: null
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
    paymentMethod: {
        type: String,
        enum: Object.values(TOPUP_PAYMENT_METHOD),
        default: TOPUP_PAYMENT_METHOD.SEPAY,
        index: true
    },
    paymentProvider: {
        type: String,
        enum: Object.values(TOPUP_PAYMENT_PROVIDER),
        default: TOPUP_PAYMENT_PROVIDER.SEPAY,
        index: true
    },
    failedAt: {
        type: Date,
        default: null
    },
    failureReason: {
        type: String,
        default: null
    },
    paidAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

export default mongoose.model("TopupOrder", topupOrderSchema);
