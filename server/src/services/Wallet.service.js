import { createHash, randomBytes } from "node:crypto";
import Reader from "../models/Reader.js";
import TopupOrder from "../models/TopupOrder.js";
import ChapterPurchase from "../models/ChapterPurchase.js";
import PaymentSecurityEvent from "../models/PaymentSecurityEvent.js";
import {
    MIN_TOPUP_AMOUNT_VND,
    TOPUP_ORDER_STATUS,
    TOPUP_PACKAGES,
    TOPUP_PAYMENT_METHOD,
    TOPUP_PAYMENT_PROVIDER,
    XU_TO_VND
} from "../constants/Topup.constant.js";

const READER_CANCEL_REASON = "reader_cancelled";

const getSepayBankConfig = () => ({
    bankCode: process.env.SEPAY_BANK_CODE?.trim(),
    accountNumber: process.env.SEPAY_BANK_ACCOUNT?.trim(),
    accountName: process.env.SEPAY_ACCOUNT_NAME?.trim()
});

const getTransferContent = (orderCode) => `SEVQR ${orderCode}`;

const toPublicOrder = (order, qrCodeUrl = null) => ({
    orderCode: order.orderCode,
    transferContent: getTransferContent(order.orderCode),
    packageId: order.packageId,
    amountVnd: order.amountVnd,
    xuAmount: order.xuAmount,
    status: order.status,
    paymentMethod: order.paymentMethod || TOPUP_PAYMENT_METHOD.SEPAY,
    paymentProvider: order.paymentProvider || TOPUP_PAYMENT_PROVIDER.SEPAY,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
    failedAt: order.failedAt || null,
    failureReason: order.failureReason || null,
    qrCodeUrl
});

const createQrCodeUrl = (order) => {
    const qrUrl = new URL("https://qr.sepay.vn/img");
    qrUrl.searchParams.set("acc", order.bankAccountNumber);
    qrUrl.searchParams.set("bank", order.bankCode);
    qrUrl.searchParams.set("amount", String(order.amountVnd));
    qrUrl.searchParams.set("des", getTransferContent(order.orderCode));
    qrUrl.searchParams.set("template", "compact");
    return qrUrl.toString();
};

const getDepositDetails = ({ packageId, amountVnd }) => {
    if (packageId) {
        const selectedPackage = TOPUP_PACKAGES[packageId];
        if (!selectedPackage) return { error: "Gói nạp không hợp lệ.", statusCode: 400 };
        return {
            packageId,
            amountVnd: selectedPackage.amountVnd,
            xuAmount: selectedPackage.xu + selectedPackage.bonus
        };
    }

    const amount = Number(amountVnd);
    if (!Number.isSafeInteger(amount) || amount < MIN_TOPUP_AMOUNT_VND || amount % XU_TO_VND !== 0) {
        return { error: "Vui lòng chọn gói hoặc nhập số tiền từ 10.000 VNĐ và là bội số của 100 VNĐ.", statusCode: 400 };
    }
    return { packageId: "CUSTOM", amountVnd: amount, xuAmount: amount / XU_TO_VND };
};

const digestPayload = (payload) => {
    try {
        return createHash("sha256").update(JSON.stringify(payload || {})).digest("hex");
    } catch {
        return createHash("sha256").update(String(Date.now())).digest("hex");
    }
};

export const recordSepaySecurityWarning = async (reason, payload = {}, orderCode = null) => {
    const payloadDigest = digestPayload(payload);
    try {
        await PaymentSecurityEvent.create({
            provider: TOPUP_PAYMENT_PROVIDER.SEPAY,
            source: "WEBHOOK",
            reason,
            orderCode,
            payloadDigest
        });
    } catch (error) {
        console.error("Could not persist SePay security event:", error.message);
    }
    console.warn(`[PaymentSecurityWarning] provider=SEPAY source=WEBHOOK reason=${reason} order=${orderCode || "unknown"} digest=${payloadDigest}`);
};

export const createTopupOrderService = async (readerId, request = {}) => {
    const deposit = getDepositDetails(request);
    if (deposit.error) return deposit;

    const { bankCode, accountNumber, accountName } = getSepayBankConfig();
    if (!process.env.SEPAY_API_KEY?.trim() || !bankCode || !accountNumber) {
        return {
            error: "Chưa cấu hình SePay đầy đủ. Cần SEPAY_API_KEY, SEPAY_BANK_CODE và SEPAY_BANK_ACCOUNT trên server.",
            statusCode: 503
        };
    }

    try {
        let order;
        for (let attempt = 0; attempt < 3; attempt += 1) {
            const orderCode = `IV${randomBytes(6).toString("hex").toUpperCase()}`;
            try {
                order = await TopupOrder.create({
                    readerId,
                    packageId: deposit.packageId,
                    orderCode,
                    amountVnd: deposit.amountVnd,
                    xuAmount: deposit.xuAmount,
                    bankCode,
                    bankAccountNumber: accountNumber,
                    paymentMethod: TOPUP_PAYMENT_METHOD.SEPAY,
                    paymentProvider: TOPUP_PAYMENT_PROVIDER.SEPAY,
                    status: TOPUP_ORDER_STATUS.PENDING
                });
                break;
            } catch (error) {
                if (error.code !== 11000 || attempt === 2) throw error;
            }
        }

        return {
            message: "Đã tạo giao dịch nạp Xu. Vui lòng quét mã QR và chuyển khoản đúng số tiền, nội dung.",
            order: toPublicOrder(order, createQrCodeUrl(order)),
            bank: { bankCode, accountNumber, accountName: accountName || null }
        };
    } catch (error) {
        console.error("Error in createTopupOrderService:", error.message);
        return { error: "Không thể tạo lệnh nạp Xu lúc này.", statusCode: 500 };
    }
};

export const getTopupOrderService = async (readerId, orderCode) => {
    try {
        const order = await TopupOrder.findOne({ readerId, orderCode }).lean();
        if (!order) return { error: "Không tìm thấy lệnh nạp Xu.", statusCode: 404 };

        const reader = await Reader.findById(readerId).select("walletBalance").lean();
        const accountName = process.env.SEPAY_ACCOUNT_NAME?.trim() || null;
        const qrCodeUrl = order.status === TOPUP_ORDER_STATUS.PENDING
            ? createQrCodeUrl(order)
            : null;
        return {
            order: toPublicOrder(order, qrCodeUrl),
            bank: { bankCode: order.bankCode, accountNumber: order.bankAccountNumber, accountName },
            walletBalance: reader?.walletBalance ?? 0
        };
    } catch (error) {
        console.error("Error in getTopupOrderService:", error.message);
        return { error: "Không thể tải trạng thái lệnh nạp Xu.", statusCode: 500 };
    }
};

export const getTopupHistoryService = async (readerId) => {
    const orders = await TopupOrder.find({ readerId, status: TOPUP_ORDER_STATUS.PAID })
        .select("orderCode packageId amountVnd xuAmount status paymentMethod paymentProvider createdAt paidAt failedAt failureReason")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
    return { orders };
};

export const getReaderTransactionsService = async (readerId, { month = "" } = {}) => {
    let dateFilter = {};
    if (month) {
        if (!/^\d{4}-\d{2}$/.test(month)) return { error: "Tháng lọc không hợp lệ", statusCode: 400 };
        const [year, monthNumber] = month.split("-").map(Number);
        if (monthNumber < 1 || monthNumber > 12) return { error: "Tháng lọc không hợp lệ", statusCode: 400 };
        dateFilter = {
            $gte: new Date(Date.UTC(year, monthNumber - 1, 1)),
            $lt: new Date(Date.UTC(year, monthNumber, 1))
        };
    }

    try {
        const orderQuery = { readerId };
        const purchaseQuery = { readerId };
        if (month) {
              orderQuery.$or = [
                  { paidAt: dateFilter },
                  { failedAt: dateFilter },
                  { status: { $in: [TOPUP_ORDER_STATUS.PENDING, TOPUP_ORDER_STATUS.PROCESSING] }, createdAt: dateFilter },
                  {
                      status: { $in: [TOPUP_ORDER_STATUS.PAID, TOPUP_ORDER_STATUS.FAILED] },
                      paidAt: null,
                      failedAt: null,
                      createdAt: dateFilter
                  }
              ];
            purchaseQuery.createdAt = dateFilter;
        }
        const [orders, purchases] = await Promise.all([
            TopupOrder.find(orderQuery)
                .select("orderCode amountVnd xuAmount status paymentMethod createdAt paidAt failedAt")
                .lean(),
            ChapterPurchase.find(purchaseQuery)
                .select("_id storyId chapterId price createdAt")
                .populate({ path: "storyId", select: "title" })
                .populate({ path: "chapterId", select: "chapterNumber title" })
                .lean()
        ]);

        const transactions = [
            ...orders.map(order => ({
                id: order.orderCode,
                code: order.orderCode,
                type: "TOPUP",
                typeLabel: "Nạp Xu",
                direction: "IN",
                amount: order.xuAmount,
                amountVnd: order.amountVnd,
                status: order.status === TOPUP_ORDER_STATUS.PAID
                    ? "SUCCESS"
                    : order.status === TOPUP_ORDER_STATUS.FAILED ? "FAILED" : "PENDING",
                createdAt: order.paidAt || order.failedAt || order.createdAt
            })),
            ...purchases.map(purchase => ({
                id: purchase._id,
                code: `CH-${purchase._id.toString().slice(-10).toUpperCase()}`,
                type: "CHAPTER_PURCHASE",
                typeLabel: "Mua chương",
                direction: "OUT",
                amount: purchase.price,
                status: "SUCCESS",
                createdAt: purchase.createdAt,
                storyTitle: purchase.storyId?.title || "Truyện đã xóa",
                chapterTitle: purchase.chapterId
                    ? `Chương ${purchase.chapterId.chapterNumber}: ${purchase.chapterId.title}`
                    : "Chương đã xóa"
            }))
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return { transactions };
    } catch (error) {
        console.error("Error loading reader transaction history:", error.message);
        return { error: "Không thể tải lịch sử giao dịch", statusCode: 500 };
    }
};

export const cancelTopupOrderService = async (readerId, orderCode) => {
    try {
        let order = await TopupOrder.findOneAndUpdate(
            { readerId, orderCode, status: TOPUP_ORDER_STATUS.PENDING },
            {
                $set: {
                    status: TOPUP_ORDER_STATUS.FAILED,
                    failedAt: new Date(),
                    failureReason: READER_CANCEL_REASON
                }
            },
            { new: true }
        ).lean();
        if (!order) order = await TopupOrder.findOne({ readerId, orderCode }).lean();
        if (!order) return { error: "Không tìm thấy lệnh nạp Xu.", statusCode: 404 };

        const reader = await Reader.findById(readerId).select("walletBalance").lean();
        return { order: toPublicOrder(order), walletBalance: reader?.walletBalance ?? 0 };
    } catch (error) {
        console.error("Error cancelling topup order:", error.message);
        return { error: "Không thể hủy giao dịch lúc này.", statusCode: 500 };
    }
};

const findOrderCode = (payload) => {
    const text = [payload.code, payload.content, payload.description]
        .filter(Boolean)
        .join(" ")
        .toUpperCase();
    return text.match(/IV[A-F0-9]{12}/)?.[0] || null;
};

export const processSepayWebhookService = async (payload = {}) => {
    const transactionId = payload.id == null ? "" : String(payload.id).trim();
    if (!transactionId) {
        await recordSepaySecurityWarning("missing_transaction_id", payload);
        return { ignored: true, reason: "missing_transaction_id" };
    }

    const transferType = String(payload.transferType || "").toLowerCase();
    if (transferType === "out") return { ignored: true, reason: "not_incoming" };
    if (transferType !== "in") {
        await recordSepaySecurityWarning("invalid_transfer_type", payload);
        return { ignored: true, reason: "invalid_transfer_type" };
    }

    const bankConfig = getSepayBankConfig();
    const receivingAccount = String(payload.accountNumber || "").replace(/\D/g, "");
    const orderCode = findOrderCode(payload);
    if (!orderCode) {
        await recordSepaySecurityWarning("missing_order_code", payload);
        return { ignored: true, reason: "missing_order_code" };
    }

    const order = await TopupOrder.findOne({ orderCode });
    if (!order) {
        await recordSepaySecurityWarning("order_not_found", payload, orderCode);
        return { ignored: true, reason: "order_not_found" };
    }
    const cancelledByReader = order.status === TOPUP_ORDER_STATUS.FAILED && order.failureReason === READER_CANCEL_REASON;
    if (![TOPUP_ORDER_STATUS.PENDING, TOPUP_ORDER_STATUS.PROCESSING].includes(order.status) && !cancelledByReader) {
        return order.status === TOPUP_ORDER_STATUS.PAID
            ? { duplicate: true, orderCode }
            : { ignored: true, reason: "order_not_pending", orderCode };
    }

    const expectedAccount = String(order.bankAccountNumber || bankConfig.accountNumber || "").replace(/\D/g, "");
    if (!expectedAccount || receivingAccount !== expectedAccount) {
        await recordSepaySecurityWarning("receiving_account_mismatch", payload, orderCode);
        return { ignored: true, reason: "receiving_account_mismatch", orderCode };
    }

    const transferAmount = Number(payload.transferAmount);
    if (!Number.isSafeInteger(transferAmount) || transferAmount !== order.amountVnd) {
        await recordSepaySecurityWarning("amount_mismatch", payload, orderCode);
        return { ignored: true, reason: "amount_mismatch", orderCode };
    }

    const priorTransaction = await TopupOrder.findOne({ sepayTransactionId: transactionId }).lean();
    if (priorTransaction && priorTransaction.orderCode !== orderCode) {
        await recordSepaySecurityWarning("transaction_id_reused", payload, orderCode);
        return { ignored: true, reason: "transaction_id_reused", orderCode };
    }

    let claimedOrder = order;
    if (order.status === TOPUP_ORDER_STATUS.PENDING || cancelledByReader) {
        const filter = cancelledByReader
            ? { _id: order._id, status: TOPUP_ORDER_STATUS.FAILED, failureReason: READER_CANCEL_REASON }
            : { _id: order._id, status: TOPUP_ORDER_STATUS.PENDING };
        claimedOrder = await TopupOrder.findOneAndUpdate(
            filter,
            {
                $set: {
                    status: TOPUP_ORDER_STATUS.PROCESSING,
                    sepayTransactionId: transactionId,
                    failedAt: null,
                    failureReason: null
                }
            },
            { new: true }
        );
        if (!claimedOrder) {
            const currentOrder = await TopupOrder.findById(order._id);
            const wasCancelledDuringClaim = currentOrder?.status === TOPUP_ORDER_STATUS.FAILED && currentOrder.failureReason === READER_CANCEL_REASON;
            if (wasCancelledDuringClaim) {
                claimedOrder = await TopupOrder.findOneAndUpdate(
                    { _id: order._id, status: TOPUP_ORDER_STATUS.FAILED, failureReason: READER_CANCEL_REASON },
                    {
                        $set: {
                            status: TOPUP_ORDER_STATUS.PROCESSING,
                            sepayTransactionId: transactionId,
                            failedAt: null,
                            failureReason: null
                        }
                    },
                    { new: true }
                );
            } else {
                claimedOrder = currentOrder;
            }
        }
    }

    if (!claimedOrder) claimedOrder = await TopupOrder.findById(order._id);
    if (!claimedOrder || claimedOrder.sepayTransactionId !== transactionId) {
        await recordSepaySecurityWarning("order_already_claimed", payload, orderCode);
        return { ignored: true, reason: "order_already_claimed", orderCode };
    }
    if (claimedOrder.status === TOPUP_ORDER_STATUS.PAID) return { duplicate: true, orderCode };

    const creditedReader = await Reader.findOneAndUpdate(
        { _id: claimedOrder.readerId, pendingTopupCredits: { $ne: orderCode } },
        {
            $inc: { walletBalance: claimedOrder.xuAmount },
            $addToSet: { pendingTopupCredits: orderCode }
        },
        { new: true }
    ).select("walletBalance").lean();

    if (!creditedReader) {
        const reader = await Reader.findById(claimedOrder.readerId)
            .select("walletBalance pendingTopupCredits")
            .lean();
        if (!reader?.pendingTopupCredits?.includes(orderCode)) {
            throw new Error("Reader wallet credit could not be applied");
        }
    }

    const paidOrder = await TopupOrder.findOneAndUpdate(
        {
            _id: claimedOrder._id,
            status: TOPUP_ORDER_STATUS.PROCESSING,
            sepayTransactionId: transactionId
        },
        { $set: { status: TOPUP_ORDER_STATUS.PAID, paidAt: new Date(), failedAt: null, failureReason: null } },
        { new: true }
    );

    if (!paidOrder) {
        const currentOrder = await TopupOrder.findById(claimedOrder._id).lean();
        if (currentOrder?.status !== TOPUP_ORDER_STATUS.PAID) throw new Error("Topup order could not be marked paid");
    }

    await Reader.updateOne({ _id: claimedOrder.readerId }, { $pull: { pendingTopupCredits: orderCode } });
    return { credited: true, orderCode };
};
