import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { READER_ISACTIVE } from "../constants/Reader.constant.js";
import { ACCOUNT_ROLE } from "../constants/AccountRole.constant.js";

const readerResponseTransform = (_document, reader) => {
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
    avatarUrl: {
        type: String,
        default: null
    },
    bio: {
        type: String,
        default: null
    },
    walletBalance: {
        type: Number,
        default: 0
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
    banReason: {
        type: String,
        default: null
    },
    banUntil: {
        type: Date,
        default: null
    },
    sessionVersion: {
        type: Number,
        default: 0
    },
    accountRole: {
        type: String,
        enum: Object.values(ACCOUNT_ROLE),
        default: ACCOUNT_ROLE.READER
    },
    roleNotice: {
        type: String,
        default: null
    },
    passwordResetOtpHash: { type: String, default: null },
    passwordResetOtpExpiresAt: { type: Date, default: null }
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
