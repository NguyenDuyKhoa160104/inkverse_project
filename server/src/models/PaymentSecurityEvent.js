import mongoose from "mongoose";
import { TOPUP_PAYMENT_PROVIDER } from "../constants/Topup.constant.js";

const paymentSecurityEventSchema = new mongoose.Schema({
    provider: {
        type: String,
        enum: [TOPUP_PAYMENT_PROVIDER.SEPAY],
        required: true,
        index: true
    },
    source: {
        type: String,
        enum: ["WEBHOOK"],
        required: true
    },
    orderCode: {
        type: String,
        default: null,
        index: true
    },
    reason: {
        type: String,
        required: true
    },
    payloadDigest: {
        type: String,
        required: true
    }
}, { timestamps: true });

export default mongoose.model("PaymentSecurityEvent", paymentSecurityEventSchema);
