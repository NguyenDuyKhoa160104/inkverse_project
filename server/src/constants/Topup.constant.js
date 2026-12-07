export const TOPUP_PACKAGES = Object.freeze({
    p0: { xu: 30, bonus: 0, amountVnd: 3000 },
    p1: { xu: 500, bonus: 0, amountVnd: 50000 },
    p2: { xu: 1200, bonus: 100, amountVnd: 100000 },
    p3: { xu: 3000, bonus: 400, amountVnd: 250000 },
    p4: { xu: 6500, bonus: 1000, amountVnd: 500000 }
});

export const XU_TO_VND = 100;
export const TOPUP_ORDER_STATUS = Object.freeze({
    PENDING: "PENDING",
    PROCESSING: "PROCESSING",
    PAID: "PAID"
});
