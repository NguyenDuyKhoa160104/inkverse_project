import { randomBytes } from "node:crypto";
import Reader from "../models/Reader.js";
import TopupOrder from "../models/TopupOrder.js";
import { TOPUP_ORDER_STATUS, TOPUP_PACKAGES } from "../constants/Topup.constant.js";

const getSepayBankConfig = () => ({
    bankCode: process.env.SEPAY_BANK_CODE?.trim(),
    accountNumber: process.env.SEPAY_BANK_ACCOUNT?.trim(),
    accountName: process.env.SEPAY_ACCOUNT_NAME?.trim()
});

const toPublicOrder = (order, qrCodeUrl = null) => ({
    orderCode: order.orderCode,
    packageId: order.packageId,
    amountVnd: order.amountVnd,
    xuAmount: order.xuAmount,
    status: order.status,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
    qrCodeUrl
});

export const createTopupOrderService = async (readerId, packageId) => {
    const selectedPackage = TOPUP_PACKAGES[packageId];
    if (!selectedPackage) {
        return { error: "Gói Xu không hợp lệ", statusCode: 400 };
    }

    const { bankCode, accountNumber, accountName } = getSepayBankConfig();
    if (!process.env.SEPAY_API_KEY || !bankCode || !accountNumber) {
        return {
            error: "Chưa cấu hình đầy đủ SePay. Cần SEPAY_API_KEY, SEPAY_BANK_CODE và SEPAY_BANK_ACCOUNT trên server.",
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
                    packageId,
                    orderCode,
                    amountVnd: selectedPackage.amountVnd,
                    xuAmount: selectedPackage.xu + selectedPackage.bonus,
                    bankCode,
                    bankAccountNumber: accountNumber,
                    status: TOPUP_ORDER_STATUS.PENDING
                });
                break;
            } catch (error) {
                if (error.code !== 11000 || attempt === 2) throw error;
            }
        }

        const qrUrl = new URL("https://vietqr.app/img");
        qrUrl.searchParams.set("acc", accountNumber);
        qrUrl.searchParams.set("bank", bankCode);
        qrUrl.searchParams.set("amount", String(order.amountVnd));
        qrUrl.searchParams.set("des", order.orderCode);
        qrUrl.searchParams.set("template", "compact");
        if (accountName) qrUrl.searchParams.set("holder", accountName);

        return {
            order: toPublicOrder(order, qrUrl.toString()),
            bank: { bankCode, accountNumber, accountName: accountName || null }
        };
    } catch (error) {
        console.error("Error in createTopupOrderService:", error);
        return { error: "Không thể tạo lệnh nạp Xu lúc này", statusCode: 500 };
    }
};

export const getTopupOrderService = async (readerId, orderCode) => {
    try {
        const order = await TopupOrder.findOne({ readerId, orderCode }).lean();
        if (!order) return { error: "Không tìm thấy lệnh nạp Xu", statusCode: 404 };

        const reader = await Reader.findById(readerId).select("wallet_balance").lean();
        return {
            order: toPublicOrder(order),
            walletBalance: reader?.wallet_balance ?? 0
        };
    } catch (error) {
        console.error("Error in getTopupOrderService:", error);
        return { error: "Không thể tải trạng thái lệnh nạp Xu", statusCode: 500 };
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
    if (!transactionId) return { ignored: true, reason: "missing_transaction_id" };

    const transferType = String(payload.transferType || "").toLowerCase();
    if (transferType === "out") {
        return { ignored: true, reason: "not_incoming" };
    }
    if (transferType !== "in") {
        return { ignored: true, reason: "invalid_transfer_type" };
    }

    const bankConfig = getSepayBankConfig();
    const receivingAccount = String(payload.accountNumber || "").replace(/\D/g, "");

    const orderCode = findOrderCode(payload);
    if (!orderCode) return { ignored: true, reason: "missing_order_code" };

    const order = await TopupOrder.findOne({ orderCode });
    if (!order) return { ignored: true, reason: "order_not_found" };
    if (order.status === TOPUP_ORDER_STATUS.PAID) {
        return { duplicate: true, orderCode };
    }

    const expectedAccount = String(order.bankAccountNumber || bankConfig.accountNumber || "").replace(/\D/g, "");
    if (!expectedAccount || receivingAccount !== expectedAccount) {
        return { ignored: true, reason: "receiving_account_mismatch", orderCode };
    }

    const transferAmount = Number(payload.transferAmount);
    if (!Number.isFinite(transferAmount) || transferAmount !== order.amountVnd) {
        return { ignored: true, reason: "amount_mismatch", orderCode };
    }

    const priorTransaction = await TopupOrder.findOne({ sepayTransactionId: transactionId }).lean();
    if (priorTransaction && priorTransaction.orderCode !== orderCode) {
        return { duplicate: true, orderCode: priorTransaction.orderCode };
    }

    let claimedOrder = order;
    if (order.status === TOPUP_ORDER_STATUS.PENDING) {
        claimedOrder = await TopupOrder.findOneAndUpdate(
            { _id: order._id, status: TOPUP_ORDER_STATUS.PENDING },
            {
                $set: {
                    status: TOPUP_ORDER_STATUS.PROCESSING,
                    sepayTransactionId: transactionId
                }
            },
            { new: true }
        );
    }

    if (!claimedOrder) {
        claimedOrder = await TopupOrder.findById(order._id);
    }
    if (!claimedOrder || claimedOrder.sepayTransactionId !== transactionId) {
        return { ignored: true, reason: "order_already_claimed", orderCode };
    }
    if (claimedOrder.status === TOPUP_ORDER_STATUS.PAID) {
        return { duplicate: true, orderCode };
    }

    const creditedReader = await Reader.findOneAndUpdate(
        {
            _id: claimedOrder.readerId,
            pendingTopupCredits: { $ne: orderCode }
        },
        {
            $inc: { wallet_balance: claimedOrder.xuAmount },
            $addToSet: { pendingTopupCredits: orderCode }
        },
        { new: true }
    ).select("wallet_balance").lean();

    if (!creditedReader) {
        const reader = await Reader.findById(claimedOrder.readerId)
            .select("wallet_balance pendingTopupCredits")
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
        { $set: { status: TOPUP_ORDER_STATUS.PAID, paidAt: new Date() } },
        { new: true }
    );

    if (!paidOrder) {
        const currentOrder = await TopupOrder.findById(claimedOrder._id).lean();
        if (currentOrder?.status !== TOPUP_ORDER_STATUS.PAID) {
            throw new Error("Topup order could not be marked paid");
        }
    }

    await Reader.updateOne(
        { _id: claimedOrder.readerId },
        { $pull: { pendingTopupCredits: orderCode } }
    );

    return { credited: true, orderCode };
};
