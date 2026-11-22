import React, { useState } from "react";

// Dữ liệu cứng (Mock Data) cho danh sách Tác giả (khớp với Writer.seeder.js + Story.seeder.js + UI15)
const sampleWriters = [
  {
    id: "WRT-20101",
    penName: "Nam Cao",
    tierBadge: "Bạch Kim",
    badgeBg: "#EDE7F6",
    badgeColor: "#7C4DFF",
    email: "namcao@inkverse.com",
    avatarInitials: "NC",
    avatarBg: "#1976D2",
    bio: "Tác giả chuyên sáng tác truyện ngắn hiện thực xã hội và tâm lý nhân vật.",
    storyCount: "12 bộ truyện (148 chương)",
    featuredStory: "Ánh Đèn Cuối Ngõ",
    revenueBalance: "1,500,000 đ",
    revenueCoin: "15,000 Xu khả dụng",
    shareRate: "Tỷ lệ chia sẻ: 70/30",
    status: "ACTIVE",
    statusLabel: "Đang hoạt động",
    aiFlag: "100% Bản quyền gốc",
    aiFlagType: "safe",
    banReason: "",
    banUntil: null,
  },
  {
    id: "WRT-20145",
    penName: "Xuân Diệu",
    tierBadge: "Kim Cương",
    badgeBg: "#E3F2FD",
    badgeColor: "#1976D2",
    email: "xuandieu@inkverse.com",
    avatarInitials: "XD",
    avatarBg: "#0F766E",
    bio: "Nhà thơ, tác giả của những tác phẩm tình yêu nồng nàn và lãng mạn.",
    storyCount: "19 bộ truyện (310 chương)",
    featuredStory: "Mùa Hạ Không Tên",
    revenueBalance: "3,200,000 đ",
    revenueCoin: "32,000 Xu khả dụng",
    shareRate: "Tỷ lệ chia sẻ: 75/25",
    status: "ACTIVE",
    statusLabel: "Đang hoạt động",
    aiFlag: "99.2% An toàn",
    aiFlagType: "safe",
    banReason: "",
    banUntil: null,
  },
  {
    id: "WRT-89241",
    penName: "Bạch Khởi Studio",
    tierBadge: "AI Flagged",
    badgeBg: "#FFEBEE",
    badgeColor: "#D32F2F",
    email: "bachkhoi.author@inkverse.com",
    avatarInitials: "BK",
    avatarBg: "#7C4DFF",
    bio: "Nhóm dịch và sáng tác truyện tiên hiệp, huyền huyễn dài kỳ.",
    storyCount: "04 bộ truyện (86 chương)",
    featuredStory: "Huyền Thiên Biến",
    revenueBalance: "15,240,000 đ",
    revenueCoin: "152,400 Xu (Đóng băng)",
    shareRate: "Đang tạm dừng rút tiền",
    status: "INACTIVE",
    statusLabel: "Tạm khóa (30 ngày)",
    aiFlag: "Buff View & Đạo văn",
    aiFlagType: "danger",
    banReason:
      "Phát hiện sử dụng bot farm tạo 1,200 tài khoản ảo tự động đọc và mở khóa chương nhằm trục lợi chính sách thưởng tác giả mới (Vi phạm Điều 8.2 Quy chế InkVerse).",
    banUntil: "22/12/2026",
  },
  {
    id: "WRT-20218",
    penName: "Thạch Lam",
    tierBadge: "Tiêu chuẩn",
    badgeBg: "#E8F5E9",
    badgeColor: "#2E7D32",
    email: "thachlam@inkverse.com",
    avatarInitials: "TL",
    avatarBg: "#4338CA",
    bio: "Cây bút nhẹ nhàng, tinh tế và giàu cảm xúc đời thường.",
    storyCount: "05 bộ truyện (42 chương)",
    featuredStory: "Chuyến Tàu Qua Phố Nhỏ",
    revenueBalance: "0 đ",
    revenueCoin: "0 Xu (Truyện miễn phí)",
    shareRate: "Tỷ lệ chia sẻ: 70/30",
    status: "ACTIVE",
    statusLabel: "Đang hoạt động",
    aiFlag: "100% An toàn",
    aiFlagType: "safe",
    banReason: "",
    banUntil: null,
  },
  {
    id: "WRT-20309",
    penName: "Tô Hoài",
    tierBadge: "Chờ duyệt",
    badgeBg: "#FFF3E0",
    badgeColor: "#ED6C02",
    email: "tohoai@inkverse.com",
    avatarInitials: "TH",
    avatarBg: "#D97706",
    bio: "Tác giả văn học thiếu nhi, phiêu lưu và đồng thoại đặc sắc.",
    storyCount: "03 bộ truyện (28 chương)",
    featuredStory: "Bí Mật Khu Rừng Xanh",
    revenueBalance: "850,000 đ",
    revenueCoin: "8,500 Xu khả dụng",
    shareRate: "Tỷ lệ chia sẻ: 70/30",
    status: "INACTIVE",
    statusLabel: "Tạm ngưng hoạt động",
    aiFlag: "Chờ xác minh CCCD",
    aiFlagType: "warning",
    banReason:
      "Tài khoản tác giả đang tạm khóa chờ bổ sung thông tin xác thực ngân hàng thụ hưởng.",
    banUntil: "Chờ xác minh",
  },
];

// Nhật ký kiểm soát & xử lý vi phạm Tác giả
const writerAuditLogs = [
  {
    adminName: "SuperAdmin (Admin)",
    roleColor: "#1976D2",
    roleBg: "#E3F2FD",
    time: "15:10 • Hôm nay",
    actionText: "Đã khóa 30 ngày & đóng băng 152,400 Xu doanh thu của tác giả",
    targetEmail: "bachkhoi.author@inkverse.com",
    reason:
      "Lý do: Vi phạm bản quyền & dùng tool buff lượt đọc ảo (Điều 8.2 Quy chế Tác giả).",
  },
  {
    adminName: "AI Sentinel Guard",
    roleColor: "#7C4DFF",
    roleBg: "#EDE7F6",
    time: "13:05 • Hôm nay",
    actionText: "Phát hiện trùng lặp nội dung 68% tại bản thảo chương mới của",
    targetEmail: "tohoai@inkverse.com",
    reason:
      "Hệ thống đã chuyển chương sang hàng đợi Kiểm duyệt thủ công (UI07).",
  },
  {
    adminName: "Huỳnh Anh (Moderator)",
    roleColor: "#2E7D32",
    roleBg: "#E8F5E9",
    time: "09:45 • Hôm nay",
    actionText: "Đã phê duyệt nâng hạng hợp tác Bạch Kim (75/25) cho tác giả",
    targetEmail: "xuandieu@inkverse.com",
    reason:
      "Đạt mốc doanh thu trên 3,000,000 đ và 100% chương không vi phạm tiêu chuẩn.",
  },
];

export default function WriterManagement({ onNavigate }) {
  // State tĩnh giúp click chọn từng tác giả trên bảng để hiển thị sang cột phải
  const [selectedWriter, setSelectedWriter] = useState(sampleWriters[2]);

  return (
    <div className="admin-layout">
      {/* CSS nội bộ độc lập cho trang WriterManagement.jsx */}
      <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background-color: #F4F6F9;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          color: #1E293B;
        }

        /* ================= SIDEBAR TRÁI ================= */
        .admin-sidebar {
          width: 250px;
          background: #FFFFFF;
          border-right: 1px solid #E2E8F0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .sidebar-brand {
          padding: 20px 20px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #F1F5F9;
        }

        .brand-logo {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #1976D2;
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 16px;
        }

        .brand-title {
          font-size: 15px;
          font-weight: 800;
          color: #0F172A;
          letter-spacing: 0.3px;
        }

        .brand-sub {
          font-size: 10px;
          font-weight: 700;
          color: #1976D2;
          letter-spacing: 0.8px;
        }

        .sidebar-menu {
          padding: 16px 12px;
          flex: 1;
        }

        .menu-group-label {
          font-size: 11px;
          font-weight: 700;
          color: #94A3B8;
          padding: 12px 12px 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .menu-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13.5px;
          font-weight: 500;
          color: #475569;
          cursor: pointer;
          margin-bottom: 4px;
          transition: all 0.15s;
        }

        .menu-item:hover {
          background: #F1F5F9;
          color: #0F172A;
        }

        .menu-item.active {
          background: #E3F2FD;
          color: #1976D2;
          font-weight: 600;
        }

        .menu-item-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .menu-badge-danger {
          background: #FFEBEE;
          color: #D32F2F;
          font-size: 10px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 12px;
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid #F1F5F9;
        }

        .engine-box {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 12px;
          margin-bottom: 12px;
        }

        .engine-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          color: #64748B;
          margin-bottom: 4px;
        }

        .engine-status {
          color: #2E7D32;
          font-weight: 700;
        }

        .engine-name {
          font-size: 12.5px;
          font-weight: 700;
          color: #1E293B;
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 12px;
          background: none;
          border: none;
          color: #D32F2F;
          font-weight: 600;
          font-size: 13.5px;
          cursor: pointer;
          border-radius: 8px;
        }

        /* ================= MAIN & TOPBAR ================= */
        .admin-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .admin-topbar {
          height: 64px;
          background: #FFFFFF;
          border-bottom: 1px solid #E2E8F0;
          padding: 0 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .breadcrumb {
          font-size: 12.5px;
          color: #64748B;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .breadcrumb strong {
          color: #1976D2;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .pill-online {
          background: #EDE7F6;
          color: #7C4DFF;
          font-size: 12px;
          font-weight: 600;
          padding: 5px 12px;
          border-radius: 20px;
        }

        .admin-user-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-left: 12px;
          border-left: 1px solid #E2E8F0;
        }

        .admin-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #1976D2;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
        }

        /* ================= NỘI DUNG QUẢN LÝ TÁC GIẢ ================= */
        .page-container {
          padding: 24px 28px 60px;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .page-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;
        }

        .page-title {
          font-size: 23px;
          font-weight: 800;
          color: #0F172A;
        }

        .ui-tag {
          background: #EDE7F6;
          color: #7C4DFF;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 9px;
          border-radius: 6px;
        }

        .page-subtitle {
          font-size: 13px;
          color: #64748B;
          max-width: 700px;
          line-height: 1.5;
        }

        .header-btns {
          display: flex;
          gap: 10px;
        }

        .btn-white {
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          color: #334155;
          padding: 9px 14px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-primary {
          background: #1976D2;
          border: none;
          color: #FFFFFF;
          padding: 9px 16px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        /* 4 THẺ KPI TÁC GIẢ */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 18px;
        }

        .kpi-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 16px 18px;
        }

        .kpi-label {
          font-size: 11px;
          font-weight: 700;
          color: #64748B;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .kpi-main {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 6px;
        }

        .kpi-number {
          font-size: 24px;
          font-weight: 800;
          color: #0F172A;
        }

        .kpi-sub {
          font-size: 11.5px;
          color: #64748B;
        }

        /* THANH TÌM KIẾM & BỘ LỌC */
        .filter-bar {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .filter-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #F8FAFC;
          border: 1px solid #CBD5E1;
          padding: 8px 14px;
          border-radius: 8px;
        }

        .filter-search input {
          border: none;
          background: transparent;
          outline: none;
          font-size: 13px;
          width: 100%;
          color: #0F172A;
        }

        .filter-selects {
          display: flex;
          gap: 10px;
        }

        .filter-select {
          background: #F8FAFC;
          border: 1px solid #CBD5E1;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          outline: none;
        }

        /* LAYOUT 2 CỘT CHÍNH */
        .content-split {
          display: grid;
          grid-template-columns: 1.65fr 1fr;
          gap: 20px;
          align-items: start;
        }

        .datagrid-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          overflow: hidden;
        }

        .datagrid-header {
          padding: 16px 20px;
          border-bottom: 1px solid #E2E8F0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .datagrid-title {
          font-size: 15px;
          font-weight: 800;
          color: #0F172A;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .count-pill {
          background: #EDE7F6;
          color: #7C4DFF;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 9px;
          border-radius: 12px;
        }

        .writer-table {
          width: 100%;
          border-collapse: collapse;
        }

        .writer-table th {
          background: #F8FAFC;
          text-align: left;
          padding: 11px 16px;
          font-size: 11px;
          font-weight: 700;
          color: #64748B;
          text-transform: uppercase;
          border-bottom: 1px solid #E2E8F0;
        }

        .writer-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #F1F5F9;
          font-size: 12.5px;
          vertical-align: middle;
        }

        .writer-row {
          cursor: pointer;
          transition: background 0.15s;
        }

        .writer-row:hover {
          background: #F8FAFC;
        }

        .writer-row.selected {
          background: #F5F3FF;
          border-left: 4px solid #7C4DFF;
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 13px;
          flex-shrink: 0;
        }

        .user-name-row {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 2px;
        }

        .user-name {
          font-weight: 700;
          color: #0F172A;
          font-size: 13.5px;
        }

        .mini-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 4px;
        }

        .user-email {
          font-size: 12px;
          color: #64748B;
        }

        .user-id {
          font-size: 11px;
          color: #94A3B8;
        }

        .status-pill {
          display: inline-block;
          padding: 4px 9px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
        }

        .status-pill.ACTIVE {
          background: #E8F5E9;
          color: #2E7D32;
        }

        .status-pill.INACTIVE {
          background: #FFF3E0;
          color: #ED6C02;
        }

        .status-pill.BANNED {
          background: #FFEBEE;
          color: #D32F2F;
        }

        .btn-table-ban {
          background: #FFEBEE;
          color: #D32F2F;
          border: 1px solid #FECACA;
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 11.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .datagrid-footer {
          padding: 14px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #64748B;
        }

        .pagination {
          display: flex;
          gap: 6px;
        }

        .page-btn {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .page-btn.active {
          background: #1976D2;
          color: #FFFFFF;
          border-color: #1976D2;
        }

        /* ================= CỘT PHẢI: THIẾT LẬP LỆNH KHÓA TÁC GIẢ ================= */
        .right-column {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .ban-console-card {
          background: #FFFFFF;
          border: 2px solid #FECACA;
          border-radius: 12px;
          padding: 18px 20px;
          box-shadow: 0 4px 12px rgba(211, 47, 47, 0.05);
        }

        .ban-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid #F1F5F9;
        }

        .ban-title {
          font-size: 15px;
          font-weight: 800;
          color: #0F172A;
        }

        .ban-sub {
          font-size: 11.5px;
          color: #64748B;
        }

        .ban-status-tag {
          background: #D32F2F;
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 800;
          padding: 4px 8px;
          border-radius: 6px;
          text-transform: uppercase;
        }

        .target-user-box {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .form-group {
          margin-bottom: 14px;
        }

        .form-label {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 6px;
        }

        .form-select,
        .form-textarea {
          width: 100%;
          background: #F8FAFC;
          border: 1px solid #CBD5E1;
          border-radius: 8px;
          padding: 9px 12px;
          font-size: 12.5px;
          color: #0F172A;
          font-family: inherit;
          outline: none;
        }

        .form-textarea {
          min-height: 76px;
          resize: vertical;
          line-height: 1.45;
        }

        .quick-reasons {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 8px;
        }

        .reason-chip {
          background: #F1F5F9;
          color: #475569;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: 6px;
          cursor: pointer;
        }

        .enforcement-box {
          background: #FFFDFD;
          border: 1px solid #FEE2E2;
          border-radius: 8px;
          padding: 12px;
          margin-bottom: 16px;
        }

        .enforcement-title {
          font-size: 11px;
          font-weight: 800;
          color: #991B1B;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .checkbox-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 12px;
          color: #334155;
          margin-bottom: 6px;
          line-height: 1.4;
        }

        .ban-actions {
          display: flex;
          gap: 10px;
        }

        .btn-confirm-ban {
          flex: 1;
          background: #D32F2F;
          color: #FFFFFF;
          border: none;
          padding: 11px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .btn-cancel {
          background: #F1F5F9;
          color: #475569;
          border: 1px solid #CBD5E1;
          padding: 11px 16px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        /* NHẬT KÝ KIỂM SOÁT */
        .audit-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 16px 18px;
        }

        .audit-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .audit-title {
          font-size: 13.5px;
          font-weight: 800;
          color: #0F172A;
        }

        .audit-item {
          padding: 10px 12px;
          border-radius: 8px;
          background: #F8FAFC;
          border: 1px solid #F1F5F9;
          margin-bottom: 10px;
          font-size: 12px;
        }

        .audit-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .audit-role-badge {
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 4px;
        }

        .audit-reason {
          margin-top: 4px;
          font-size: 11.5px;
          color: #64748B;
          font-style: italic;
        }
      `}</style>

      {/* ================= 1. SIDEBAR BÊN TRÁI ================= */}
      <aside className="admin-sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="brand-logo">IV</div>
            <div>
              <div className="brand-title">INKVERSE-AI</div>
              <div className="brand-sub">ADMIN PORTAL</div>
            </div>
          </div>

          <div className="sidebar-menu">
            <div className="menu-group-label">Tổng quan</div>
            <div
              className="menu-item"
              onClick={() => onNavigate && onNavigate("dashboard")}
            >
              <div className="menu-item-left">
                <span>📊</span>
                <span>Dashboard & Thống kê</span>
              </div>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>📈</span>
                <span>Phân tích AI Insights</span>
              </div>
            </div>

            <div className="menu-group-label">Kiểm duyệt & Nội dung</div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>🛡️</span>
                <span>Kiểm duyệt AI</span>
              </div>
              <span className="menu-badge-danger">5 chờ duyệt</span>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>📚</span>
                <span>Quản lý Truyện & Chương</span>
              </div>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>🗂️</span>
                <span>Quản lý Thể loại</span>
              </div>
            </div>

            <div className="menu-group-label">Người dùng & Tài chính</div>
            <div
              className="menu-item"
              onClick={() => onNavigate && onNavigate("readers")}
            >
              <div className="menu-item-left">
                <span>👥</span>
                <span>Quản lý Độc giả (Reader)</span>
              </div>
            </div>
            <div
              className="menu-item active"
              onClick={() => onNavigate && onNavigate("writers")}
            >
              <div className="menu-item-left">
                <span>✍️</span>
                <span>Quản lý Tác giả (Writer)</span>
              </div>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>🔑</span>
                <span>Phân quyền</span>
              </div>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>💳</span>
                <span>Giao dịch Rút tiền</span>
              </div>
            </div>
            <div className="menu-item">
              <div className="menu-item-left">
                <span>⚖️</span>
                <span>Tỷ lệ Chia sẻ</span>
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="engine-box">
            <div className="engine-header">
              <span>AI Engine Core</span>
              <span className="engine-status">● Online</span>
            </div>
            <div className="engine-name">🤖 Sentinel-AI v2.4</div>
          </div>
          <button className="logout-btn">
            <span>↪</span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* ================= 2. KHU VỰC CHÍNH BÊN PHẢI ================= */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="breadcrumb">
            <span>Admin</span>
            <span>›</span>
            <span>Người dùng & Tài chính</span>
            <span>›</span>
            <strong>Quản lý Tác giả & Kiểm soát Bản quyền (UI15)</strong>
          </div>

          <div className="topbar-right">
            <div className="pill-online">⚡ Sentinel Copyright Guard</div>
            <div className="admin-user-chip">
              <div className="admin-avatar">SA</div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700 }}>
                  Super Admin
                </div>
                <div style={{ fontSize: "11px", color: "#64748B" }}>
                  Root Privilege
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Nội dung chính Quản lý Tác giả */}
        <main className="page-container">
          {/* Header trang */}
          <div className="page-header">
            <div>
              <div className="page-title-row">
                <h1 className="page-title">
                  Quản lý Tác giả & Kiểm soát Tài khoản
                </h1>
                <span className="ui-tag">UI15 • Writer Guard</span>
              </div>
              <p className="page-subtitle">
                Quản lý danh sách bút danh (penName), số lượng tác phẩm xuất
                bản, số dư doanh thu chia sẻ (revenueBalance) và thực thi chế
                tài khóa tài khoản tác giả vi phạm bản quyền / buff view.
              </p>
            </div>

            <div className="header-btns">
              <button className="btn-white">
                📥 Xuất báo cáo doanh thu tác giả
              </button>
              <button className="btn-primary">
                + Cấp tài khoản Tác giả đối tác
              </button>
            </div>
          </div>

          {/* 4 Thẻ Thống Kê Tác giả */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Tổng số Tác giả (Writers)</div>
              <div className="kpi-main">
                <span className="kpi-number">6,150</span>
                <span
                  style={{
                    color: "#2E7D32",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  ↗ +5.2%
                </span>
              </div>
              <div className="kpi-sub">
                4,820 tác giả đã có ít nhất 1 bộ truyện
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Tổng Doanh thu Chia sẻ (70%)</div>
              <div className="kpi-main">
                <span className="kpi-number" style={{ color: "#1976D2" }}>
                  269.8 Tr
                </span>
                <span
                  style={{
                    color: "#2E7D32",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  VNĐ
                </span>
              </div>
              <div className="kpi-sub">
                Tương đương 2,698,000 Xu cộng vào revenueBalance
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Tác giả bị khóa / Tạm ngưng</div>
              <div className="kpi-main">
                <span className="kpi-number" style={{ color: "#D32F2F" }}>
                  08
                </span>
                <span
                  style={{
                    color: "#D32F2F",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  Đang phong tỏa
                </span>
              </div>
              <div className="kpi-sub">
                05 Vi phạm bản quyền • 03 Buff view trục lợi
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Cảnh báo Đạo văn AI</div>
              <div className="kpi-main">
                <span className="kpi-number" style={{ color: "#7C4DFF" }}>
                  02
                </span>
                <span
                  style={{
                    color: "#7C4DFF",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  Cần thẩm định
                </span>
              </div>
              <div className="kpi-sub">
                Quét trùng lặp ngữ nghĩa qua Sentinel-AI v2.4
              </div>
            </div>
          </div>

          {/* Thanh Tìm kiếm & Lọc (Mục 1 của UI15) */}
          <div className="filter-bar">
            <div className="filter-search">
              <span>🔍</span>
              <input
                type="text"
                defaultValue="Bạch Khởi"
                placeholder="Tìm kiếm tác giả theo Bút danh (penName), Email hoặc Tên tác phẩm..."
              />
            </div>

            <div className="filter-selects">
              <select className="filter-select" defaultValue="WRITER">
                <option value="WRITER">Vai trò: Tác giả (Writer)</option>
                <option value="ALL">Tất cả người dùng</option>
              </select>

              <select className="filter-select" defaultValue="ALL">
                <option value="ALL">Trạng thái: Tất cả (isActive)</option>
                <option value="ACTIVE">Đang hoạt động (ACTIVE = 1)</option>
                <option value="INACTIVE">Tạm khóa (INACTIVE = 0)</option>
                <option value="BANNED">Cấm vĩnh viễn (BANNED = 2)</option>
              </select>

              <select className="filter-select" defaultValue="ALL">
                <option value="ALL">Hạng hợp đồng tác giả</option>
                <option value="DIAMOND">Tác giả Kim Cương / Bạch Kim</option>
                <option value="STANDARD">Tác giả Tiêu chuẩn (70/30)</option>
              </select>
            </div>
          </div>

          {/* Khối 2 cột: Bảng Danh sách Tác giả (Trái) & Bảng Khóa tài khoản Tác giả (Phải) */}
          <div className="content-split">
            {/* BÊN TRÁI: DataGrid Quản lý Tác giả */}
            <div className="datagrid-card">
              <div className="datagrid-header">
                <div className="datagrid-title">
                  <span>Danh sách Tài khoản Tác giả</span>
                  <span className="count-pill">5 / 6,150 tác giả</span>
                </div>
                <span style={{ fontSize: "12px", color: "#64748B" }}>
                  ● Click vào một tác giả để xem hoặc khóa tài khoản
                </span>
              </div>

              <table className="writer-table">
                <thead>
                  <tr>
                    <th>Bút danh & Email (Writer)</th>
                    <th>Tác phẩm sáng tác</th>
                    <th>Doanh thu (revenueBalance)</th>
                    <th>Trạng thái & AI</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {sampleWriters.map((writer) => {
                    const isSelected = selectedWriter.id === writer.id;
                    return (
                      <tr
                        key={writer.id}
                        className={`writer-row ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedWriter(writer)}
                      >
                        <td>
                          <div className="user-cell">
                            <div
                              className="user-avatar"
                              style={{ background: writer.avatarBg }}
                            >
                              {writer.avatarInitials}
                            </div>
                            <div>
                              <div className="user-name-row">
                                <span className="user-name">
                                  {writer.penName}
                                </span>
                                <span
                                  className="mini-badge"
                                  style={{
                                    background: writer.badgeBg,
                                    color: writer.badgeColor,
                                  }}
                                >
                                  {writer.tierBadge}
                                </span>
                              </div>
                              <div className="user-email">{writer.email}</div>
                              <div className="user-id">ID: #{writer.id}</div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div style={{ fontWeight: 700, color: "#0F172A" }}>
                            {writer.storyCount}
                          </div>
                          <div
                            style={{
                              fontSize: "11.5px",
                              color: "#1976D2",
                              fontWeight: 600,
                            }}
                          >
                            Tiêu biểu: {writer.featuredStory}
                          </div>
                        </td>

                        <td>
                          <div style={{ fontWeight: 800, color: "#2E7D32" }}>
                            {writer.revenueBalance}
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#64748B" }}>
                            {writer.revenueCoin}
                          </div>
                          <div style={{ fontSize: "10.5px", color: "#94A3B8" }}>
                            {writer.shareRate}
                          </div>
                        </td>

                        <td>
                          <span className={`status-pill ${writer.status}`}>
                            {writer.statusLabel}
                          </span>
                          <div
                            style={{
                              fontSize: "11px",
                              marginTop: "4px",
                              color:
                                writer.aiFlagType === "danger"
                                  ? "#D32F2F"
                                  : writer.aiFlagType === "warning"
                                    ? "#ED6C02"
                                    : "#2E7D32",
                              fontWeight: 600,
                            }}
                          >
                            {writer.aiFlag}
                          </div>
                        </td>

                        <td>
                          <button
                            className="btn-table-ban"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedWriter(writer);
                            }}
                          >
                            🔒 Khóa tài khoản
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="datagrid-footer">
                <span>Hiển thị 1 - 5 trên tổng số 6,150 tác giả</span>
                <div className="pagination">
                  <button className="page-btn">‹</button>
                  <button className="page-btn active">1</button>
                  <button className="page-btn">2</button>
                  <button className="page-btn">3</button>
                  <button className="page-btn">›</button>
                </div>
              </div>
            </div>

            {/* BÊN PHẢI: Thiết lập Lệnh Khóa Tài khoản Tác giả (Mục 2 - 4 UI15) */}
            <div className="right-column">
              <div className="ban-console-card">
                <div className="ban-header">
                  <div>
                    <div className="ban-title">Thiết lập Lệnh Khóa Tác giả</div>
                    <div className="ban-sub">
                      Writer Enforcement Console (Mục 2 - 4 UI15)
                    </div>
                  </div>
                  <span className="ban-status-tag">
                    STATUS: PENDING CONFIRM
                  </span>
                </div>

                {/* Thông tin Tác giả đang được chọn */}
                <div className="target-user-box">
                  <div className="user-cell">
                    <div
                      className="user-avatar"
                      style={{ background: selectedWriter.avatarBg }}
                    >
                      {selectedWriter.avatarInitials}
                    </div>
                    <div>
                      <div className="user-name">{selectedWriter.penName}</div>
                      <div className="user-email">{selectedWriter.email}</div>
                      <div
                        style={{
                          fontSize: "11px",
                          color: "#D32F2F",
                          fontWeight: 700,
                        }}
                      >
                        Doanh thu: {selectedWriter.revenueBalance} •{" "}
                        {selectedWriter.aiFlag}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#64748B",
                      background: "#E2E8F0",
                      padding: "3px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    #{selectedWriter.id}
                  </span>
                </div>

                {/* Mục 3: Dropdown chọn thời hạn khóa */}
                <div className="form-group">
                  <div className="form-label">
                    <span>Mục 3: Thời hạn thi hành kỷ luật khóa tác giả</span>
                    <span style={{ color: "#D32F2F" }}>* Bắt buộc</span>
                  </div>
                  <select className="form-select" defaultValue="30_DAYS">
                    <option value="3_DAYS">
                      Tạm khóa 3 ngày (Nhắc nhở chỉnh sửa nội dung chương vi
                      phạm)
                    </option>
                    <option value="7_DAYS">
                      Tạm khóa 7 ngày (Đăng tải chương có từ ngữ nhạy cảm)
                    </option>
                    <option value="30_DAYS">
                      Tạm khóa 30 ngày (Vi phạm bản quyền & Gian lận lượt đọc)
                    </option>
                    <option value="PERMANENT">
                      Khóa vĩnh viễn - BANNED (Đạo văn nghiêm trọng / Thu hồi
                      doanh thu)
                    </option>
                  </select>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#64748B",
                      marginTop: "4px",
                    }}
                  >
                    Hiệu lực lệnh khóa đến:{" "}
                    <strong>
                      {selectedWriter.banUntil || "22/12/2026 - 23:59:59"}
                    </strong>
                  </div>
                </div>

                {/* Mục 4: Lý do khóa tác giả */}
                <div className="form-group">
                  <div className="form-label">
                    <span>Mục 4: Căn cứ & Lý do khóa tài khoản Tác giả</span>
                    <span style={{ color: "#64748B", fontWeight: 500 }}>
                      165 / 500 ký tự
                    </span>
                  </div>
                  <textarea
                    className="form-textarea"
                    defaultValue={
                      selectedWriter.banReason ||
                      "Phát hiện sử dụng bot farm tạo 1,200 tài khoản ảo tự động đọc và mở khóa chương nhằm trục lợi chính sách thưởng tác giả mới (Vi phạm Điều 8.2 Quy chế InkVerse)."
                    }
                    placeholder="Nhập lý do khóa tài khoản gửi đến email tác giả..."
                  />
                  <div className="quick-reasons">
                    <span className="reason-chip">+ Điều 8.2 Buff View</span>
                    <span className="reason-chip">+ Điều 5.1 Đạo văn</span>
                    <span className="reason-chip">+ Nội dung 18+</span>
                  </div>
                </div>

                {/* Phạm vi cưỡng chế kỹ thuật */}
                <div className="enforcement-box">
                  <div className="enforcement-title">
                    Phạm vi cưỡng chế kỹ thuật
                  </div>
                  <label className="checkbox-row">
                    <input type="checkbox" defaultChecked />
                    <span>
                      <strong>Hủy JWT Token tức thời:</strong> Chặn quyền đăng
                      truyện/chương mới qua middleware{" "}
                      <code>isWriterActive</code>.
                    </span>
                  </label>
                  <label className="checkbox-row">
                    <input type="checkbox" defaultChecked />
                    <span>
                      <strong>Đóng băng doanh thu:</strong> Tạm giữ{" "}
                      <code>{selectedWriter.revenueBalance}</code> và đình chỉ
                      các lệnh rút tiền đang chờ duyệt tại UI13.
                    </span>
                  </label>
                  <label className="checkbox-row">
                    <input type="checkbox" defaultChecked />
                    <span>
                      <strong>Ẩn tạm thời tác phẩm:</strong> Chuyển các truyện
                      của tác giả sang trạng thái <code>HIDDEN</code> trong thời
                      gian điều tra.
                    </span>
                  </label>
                </div>

                {/* Mục 2: Nút Xác nhận Khóa */}
                <div className="ban-actions">
                  <button className="btn-confirm-ban">
                    🔒 Mục 2: Xác nhận Khóa tài khoản
                  </button>
                  <button className="btn-cancel">Hủy thao tác</button>
                </div>
              </div>

              {/* Nhật ký Kiểm soát Tác giả */}
              <div className="audit-card">
                <div className="audit-header">
                  <span className="audit-title">
                    🕒 Nhật ký Kiểm soát & Ban Tác giả
                  </span>
                  <span
                    style={{
                      fontSize: "11.5px",
                      color: "#1976D2",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Xem toàn bộ
                  </span>
                </div>

                {writerAuditLogs.map((log, idx) => (
                  <div className="audit-item" key={idx}>
                    <div className="audit-top">
                      <span
                        className="audit-role-badge"
                        style={{ background: log.roleBg, color: log.roleColor }}
                      >
                        {log.adminName}
                      </span>
                      <span style={{ fontSize: "11px", color: "#94A3B8" }}>
                        {log.time}
                      </span>
                    </div>
                    <div style={{ color: "#334155" }}>
                      {log.actionText}{" "}
                      <strong style={{ color: "#D32F2F" }}>
                        {log.targetEmail}
                      </strong>
                    </div>
                    <div className="audit-reason">{log.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
