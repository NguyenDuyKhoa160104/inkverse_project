import { timingSafeEqual } from "node:crypto";
import * as WalletService from "../services/Wallet.service.js";

const hasValidSepayKey = (authorizationHeader = "") => {
    const configuredKey = process.env.SEPAY_API_KEY?.trim();
    const match = authorizationHeader.match(/^Apikey\s+(.+)$/i);
    if (!configuredKey || !match) return false;

    const expected = Buffer.from(configuredKey);
    const received = Buffer.from(match[1].trim());
    return expected.length === received.length && timingSafeEqual(expected, received);
};

export const createTopupOrder = async (req, res) => {
    const result = await WalletService.createTopupOrderService(req.reader._id, req.body || {});
    if (result.error) {
        return res.status(result.statusCode || 400).json({ message: result.error });
    }
    return res.status(201).json(result);
};

export const getTopupHistory = async (req, res) => {
    try {
        return res.status(200).json(await WalletService.getTopupHistoryService(req.reader._id));
    } catch (error) {
        console.error("Error loading topup history:", error.message);
        return res.status(500).json({ message: "Không thể tải lịch sử nạp Xu." });
    }
};

export const getReaderTransactions = async (req, res) => {
    const result = await WalletService.getReaderTransactionsService(req.reader._id, req.query);
    if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
    return res.status(200).json(result);
};

export const cancelTopupOrder = async (req, res) => {
    const result = await WalletService.cancelTopupOrderService(req.reader._id, req.params.orderCode);
    if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
    return res.status(200).json(result);
};

export const getTopupOrder = async (req, res) => {
    const result = await WalletService.getTopupOrderService(req.reader._id, req.params.orderCode);
    if (result.error) {
        return res.status(result.statusCode || 404).json({ message: result.error });
    }
    return res.status(200).json(result);
};

export const receiveSepayWebhook = async (req, res) => {
    if (!hasValidSepayKey(req.get("authorization") || "")) {
        console.warn("[SePay] Rejected webhook with missing or invalid API Key");
        await WalletService.recordSepaySecurityWarning("invalid_or_missing_api_key", req.body || {});
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    try {
        const result = await WalletService.processSepayWebhookService(req.body);
        if (result.ignored) {
            console.warn(`[SePay] Ignored incoming transaction ${req.body?.id ?? "unknown"}: ${result.reason}`);
            if (result.reason === "not_incoming") {
                return res.status(200).json({ success: true });
            }
            return res.status(422).json({ success: false, reason: result.reason });
        }
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error processing SePay webhook:", error.message);
        return res.status(500).json({ success: false });
    }
};
