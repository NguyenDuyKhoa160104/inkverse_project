import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";

const readerResponseTransform = (_document, reader) => {
    delete reader.avatar_url;
    delete reader.wallet_balance;
    delete reader.ban_reason;
    delete reader.ban_until;
    delete reader.pendingTopupCredits;
    return reader;
};

const readerSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, "Tên đầy đủ là bắt buộc"]
    },
    email: {
        type: String,
        required: [true, "Email là bắt buộc"],
        unique: true,
    },
    password: {
        type: String,
        required: [true, "Mật khẩu là bắt buộc"],
        minlength: [6, "Mật khẩu phải có ít nhất 6 ký tự"]  
    },
    avatar_url: {
        type: String,
        default: null,
        alias: "avatarUrl"
    },
    wallet_balance: {
        type: Number,
        default: 0,
        alias: "walletBalance"
    },
    pendingTopupCredits: {
        type: [String],
        default: []
    },
    isActive: {
        type: Number,
        enum: [READER_ISACTIVE.INACTIVE, READER_ISACTIVE.ACTIVE, READER_ISACTIVE.BANNED],
        default: READER_ISACTIVE.ACTIVE
    },
    ban_reason: {
        type: String,
        default: null,
        alias: "banReason"
    },
    ban_until: {
        type: Date,
        default: null,
        alias: "banUntil"
    }
}, {
    timestamps: true,
    id: false,
    toObject: { virtuals: true, transform: readerResponseTransform },
    toJSON: { virtuals: true, transform: readerResponseTransform }
});

readerSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

readerSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
}

export default mongoose.model('Reader', readerSchema);
