const BANNED_TERMS = [
    "địt", "đụ", "đéo", "đếch", "đell", "lồn", "cặc", "buồi", "dái", "cứt",
    "đĩ", "đĩ điếm", "đĩ mẹ", "địt mẹ", "đụ mẹ", "đéo mẹ", "địt cha", "đụ cha",
    "đồ chó", "chó chết", "chó đẻ", "khốn nạn", "mất dạy", "vô học",
    "dm", "đm", "đcm", "dcm", "vcl", "vl", "cc", "wtf", "fuck", "shit",
    "bitch", "asshole", "motherfucker", "cunt", "bastard"
];

const normalizeForModeration = (value = "") => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();

const normalizedTerms = BANNED_TERMS.map(normalizeForModeration);

export const hasProhibitedCommunityLanguage = (value = "") => {
    const normalized = normalizeForModeration(value);
    return normalizedTerms.some(term => {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(normalized);
    });
};
