export const TOPUP_PACKAGES = Object.freeze({
    p10: { xu: 100, bonus: 0, amountVnd: 10000 },
    p20: { xu: 200, bonus: 0, amountVnd: 20000 },
    p0: { xu: 30, bonus: 0, amountVnd: 3000 },
    p1: { xu: 500, bonus: 0, amountVnd: 50000 },
    p2: { xu: 1200, bonus: 100, amountVnd: 100000 },
    p3: { xu: 3000, bonus: 400, amountVnd: 250000 },
    p4: { xu: 6500, bonus: 1000, amountVnd: 500000 }
});

export const XU_TO_VND = 100;
export const MIN_TOPUP_AMOUNT_VND = 10000;
export const TOPUP_ORDER_STATUS = Object.freeze({
    PENDING: "PENDING",
    PROCESSING: "PROCESSING",
    PAID: "PAID",
    FAILED: "FAILED"
});

export const TOPUP_PAYMENT_METHOD = Object.freeze({
    SEPAY: "SEPAY"
});

export const TOPUP_PAYMENT_PROVIDER = Object.freeze({
    SEPAY: "SEPAY"
});
