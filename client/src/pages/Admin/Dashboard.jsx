import React from 'react'

// Dữ liệu cứng (Mock Data) cho Biểu đồ cột Doanh thu 10 tháng
const revenueByMonth = [
  { month: 'T1', value: '165M', height: '42%', current: false },
  { month: 'T2', value: '148M', height: '38%', current: false },
  { month: 'T3', value: '195M', height: '50%', current: false },
  { month: 'T4', value: '215M', height: '55%', current: false },
  { month: 'T5', value: '245M', height: '63%', current: false },
  { month: 'T6', value: '268M', height: '69%', current: false },
  { month: 'T7', value: '258M', height: '66%', current: false },
  { month: 'T8', value: '272M', height: '70%', current: false },
  { month: 'T9', value: '270M', height: '69%', current: false },
  { month: 'T10 (Hiện tại)', value: '385.45M', height: '94%', current: true },
]

// Dữ liệu cứng cho Top Truyện Doanh Thu Cao Nhất
const topStories = [
  {
    rank: 1,
    title: 'Vạn Cổ Đệ Nhất Thần',
    author: 'Phong Thanh Dương',
    revenueVnd: '89,200,000 đ',
    revenueCoin: '892,000 Xu',
    color: '#1E293B',
    trend: 'up',
  },
  {
    rank: 2,
    title: 'Ánh Đèn Cuối Ngõ',
    author: 'Nam Cao',
    revenueVnd: '64,150,000 đ',
    revenueCoin: '641,500 Xu',
    color: '#0F766E',
    trend: 'up',
  },
  {
    rank: 3,
    title: 'Mùa Hạ Không Tên',
    author: 'Xuân Diệu',
    revenueVnd: '48,900,000 đ',
    revenueCoin: '489,000 Xu',
    color: '#4338CA',
    trend: 'flat',
  },
  {
    rank: 4,
    title: 'Chuyến Tàu Qua Phố Nhỏ',
    author: 'Thạch Lam',
    revenueVnd: '37,820,000 đ',
    revenueCoin: '378,200 Xu',
    color: '#B45309',
    trend: 'up',
  },
]

// Dữ liệu cứng cho Bảng Hoạt động Kiểm duyệt gần đây
const recentModerations = [
  {
    storyTitle: 'Huyết Chiến Ma Đô',
    chapterInfo: 'Chương 142 • 3,240 từ',
    author: 'Trần Bá Khiêm',
    aiScore: '42.8%',
    aiLabel: 'Rủi ro cao',
    aiType: 'danger',
    statusText: 'Cảnh báo vi phạm',
    statusType: 'danger',
  },
  {
    storyTitle: 'Ánh Đèn Cuối Ngõ',
    chapterInfo: 'Chương 02 • 2,180 từ',
    author: 'Nam Cao',
    aiScore: '98.5%',
    aiLabel: 'An toàn',
    aiType: 'success',
    statusText: 'Tự động duyệt',
    statusType: 'success',
  },
  {
    storyTitle: 'Mùa Hạ Không Tên',
    chapterInfo: 'Chương 02 • 4,500 từ',
    author: 'Xuân Diệu',
    aiScore: '71.2%',
    aiLabel: 'Nghi ngờ',
    aiType: 'warning',
    statusText: 'Chờ duyệt thủ công',
    statusType: 'warning',
  },
  {
    storyTitle: 'Bí Mật Khu Rừng Xanh',
    chapterInfo: 'Chương 01 • 1,950 từ',
    author: 'Tô Hoài',
    aiScore: '58.0%',
    aiLabel: 'Trùng lặp',
    aiType: 'danger',
    statusText: 'Nghi vấn đạo văn',
    statusType: 'danger',
  },
]

export default function Dashboard({ onNavigate }) {
  return (
    <div className="admin-layout">
      {/* CSS nội bộ giúp file Dashboard.jsx hoạt động độc lập */}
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
          display: flex;
          align-items: center;
          gap: 4px;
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

        .logout-btn:hover {
          background: #FFEBEE;
        }

        /* ================= KHU VỰC NỘI DUNG PHẢI ================= */
        .admin-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        /* TOPBAR */
        .admin-topbar {
          height: 64px;
          background: #FFFFFF;
          border-bottom: 1px solid #E2E8F0;
          padding: 0 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #F1F5F9;
          border: 1px solid #E2E8F0;
          padding: 8px 16px;
          border-radius: 8px;
          width: 400px;
        }

        .search-box input {
          border: none;
          background: transparent;
          outline: none;
          font-size: 13px;
          width: 100%;
          color: #1E293B;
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
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .icon-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: #64748B;
          position: relative;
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

        .admin-info-name {
          font-size: 13px;
          font-weight: 700;
          color: #0F172A;
        }

        .admin-info-role {
          font-size: 11px;
          color: #64748B;
        }

        /* ================= NỘI DUNG DASHBOARD ================= */
        .dashboard-container {
          padding: 24px 28px 60px;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 22px;
        }

        .telemetry-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .telemetry-badge {
          background: #E3F2FD;
          color: #1976D2;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .telemetry-time {
          color: #2E7D32;
        }

        .page-title {
          font-size: 24px;
          font-weight: 800;
          color: #0F172A;
          margin-bottom: 4px;
        }

        .page-subtitle {
          font-size: 13px;
          color: #64748B;
        }

        .header-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
        }

        .action-row {
          display: flex;
          gap: 10px;
        }

        .btn-outline {
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          padding: 8px 14px;
          border-radius: 7px;
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-refresh {
          background: #E3F2FD;
          border: 1px solid #BBDEFB;
          color: #1976D2;
          padding: 7px 14px;
          border-radius: 7px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-excel {
          background: #2E7D32;
          border: none;
          color: #FFFFFF;
          padding: 8px 16px;
          border-radius: 7px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        /* 4 THẺ KPI CARDS */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          margin-bottom: 22px;
        }

        .kpi-card {
          background: #FFFFFF;
          border-radius: 12px;
          padding: 18px 20px;
          border: 1px solid #E2E8F0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.03);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .kpi-card.alert-card {
          border-color: #FECACA;
          background: #FFFDFD;
        }

        .kpi-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .kpi-label {
          font-size: 11.5px;
          font-weight: 700;
          color: #64748B;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .kpi-value {
          font-size: 24px;
          font-weight: 800;
          color: #0F172A;
        }

        .kpi-value.blue { color: #1976D2; }
        .kpi-value.purple { color: #7C4DFF; }
        .kpi-value.red { color: #D32F2F; }

        .kpi-unit {
          font-size: 13px;
          font-weight: 600;
          color: #64748B;
          margin-left: 4px;
        }

        .kpi-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
        }

        .kpi-footer {
          font-size: 12px;
          color: #64748B;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .trend-up {
          color: #2E7D32;
          font-weight: 700;
        }

        .progress-track {
          height: 4px;
          background: #E2E8F0;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: 4px;
        }

        .alert-pill {
          background: #FFEBEE;
          color: #D32F2F;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 6px;
          margin-bottom: 8px;
          display: inline-block;
        }

        .kpi-link {
          font-size: 12px;
          font-weight: 600;
          color: #1976D2;
          text-decoration: underline;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        /* KHỐI BIỂU ĐỒ CỘT DOANH THU */
        .chart-card {
          background: #FFFFFF;
          border-radius: 12px;
          border: 1px solid #E2E8F0;
          padding: 22px 24px;
          margin-bottom: 22px;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
        }

        .chart-title {
          font-size: 16px;
          font-weight: 800;
          color: #0F172A;
          margin-bottom: 4px;
        }

        .chart-desc {
          font-size: 12.5px;
          color: #64748B;
        }

        .chart-legend {
          display: flex;
          align-items: center;
          gap: 18px;
          font-size: 12px;
          color: #475569;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .total-10m-box {
          background: #E3F2FD;
          color: #1976D2;
          padding: 6px 12px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 12px;
        }

        .bar-chart-area {
          height: 230px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 12px 0;
          border-bottom: 1px solid #E2E8F0;
          background: repeating-linear-gradient(
            to bottom,
            transparent,
            transparent 44px,
            #F8FAFC 45px
          );
        }

        .bar-col {
          flex: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
        }

        .bar-tooltip {
          background: #1976D2;
          color: #FFFFFF;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
          margin-bottom: 6px;
        }

        .bar-pillar {
          width: 100%;
          max-width: 64px;
          border-radius: 6px 6px 0 0;
          background: #DBEAFE;
          transition: all 0.2s;
        }

        .bar-pillar.current {
          background: #1976D2;
          box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
        }

        .bar-pillar:hover {
          opacity: 0.85;
        }

        .bar-labels {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          padding: 10px 12px 0;
        }

        .bar-month-label {
          flex: 1;
          text-align: center;
          font-size: 12px;
          color: #64748B;
          font-weight: 500;
        }

        .bar-month-label.current {
          color: #0F172A;
          font-weight: 800;
        }

        /* HÀNG DƯỚI: 2 CỘT (TOP TRUYỆN & BẢNG KIỂM DUYỆT) */
        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1.6fr;
          gap: 20px;
        }

        .panel-card {
          background: #FFFFFF;
          border-radius: 12px;
          border: 1px solid #E2E8F0;
          padding: 20px 22px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .panel-title {
          font-size: 15.5px;
          font-weight: 800;
          color: #0F172A;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .panel-tag {
          background: #F1F5F9;
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 9px;
          border-radius: 6px;
        }

        .panel-tag.purple {
          background: #EDE7F6;
          color: #7C4DFF;
        }

        /* Danh sách Top truyện */
        .top-story-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 16px;
        }

        .story-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 12px;
          border-bottom: 1px solid #F1F5F9;
        }

        .story-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rank-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #EDE7F6;
          color: #7C4DFF;
          font-size: 12px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .story-cover {
          width: 38px;
          height: 52px;
          border-radius: 6px;
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 4px;
          flex-shrink: 0;
        }

        .story-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #0F172A;
          margin-bottom: 2px;
        }

        .story-author {
          font-size: 12px;
          color: #64748B;
          margin-bottom: 4px;
        }

        .story-revenue {
          font-size: 12.5px;
          font-weight: 700;
          color: #1976D2;
        }

        .story-coin {
          color: #64748B;
          font-weight: 500;
        }

        .btn-full-width {
          width: 100%;
          padding: 10px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          color: #1976D2;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        /* Bảng kiểm duyệt AI gần đây */
        .mod-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
        }

        .mod-table th {
          text-align: left;
          font-size: 11.5px;
          font-weight: 700;
          color: #64748B;
          padding: 10px 8px;
          border-bottom: 1px solid #E2E8F0;
          background: #F8FAFC;
        }

        .mod-table td {
          padding: 12px 8px;
          border-bottom: 1px solid #F1F5F9;
          font-size: 13px;
          vertical-align: middle;
        }

        .mod-story-title {
          font-weight: 700;
          color: #0F172A;
          margin-bottom: 2px;
        }

        .mod-chapter-sub {
          font-size: 11.5px;
          color: #64748B;
        }

        .score-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-weight: 700;
          font-size: 12.5px;
        }

        .badge-pill {
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          display: inline-block;
        }

        .badge-pill.danger {
          background: #FFEBEE;
          color: #D32F2F;
        }

        .badge-pill.success {
          background: #E8F5E9;
          color: #2E7D32;
        }

        .badge-pill.warning {
          background: #FFF3E0;
          color: #ED6C02;
        }

        .mod-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 8px;
        }

        .mod-count-text {
          font-size: 12px;
          color: #64748B;
        }

        .btn-purple {
          background: #7C4DFF;
          color: #FFFFFF;
          border: none;
          padding: 9px 16px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>

      {/* ================= 1. SIDEBAR BÊN TRÁI ================= */}
      <aside className="admin-sidebar">
        <div>
          {/* Logo thương hiệu */}
          <div className="sidebar-brand">
            <div className="brand-logo">IV</div>
            <div>
              <div className="brand-title">INKVERSE-AI</div>
              <div className="brand-sub">ADMIN PORTAL</div>
            </div>
          </div>

          {/* Danh sách Menu điều hướng */}
          <div className="sidebar-menu">
            <div className="menu-group-label">Tổng quan</div>
            <div
              className="menu-item active"
              onClick={() => onNavigate && onNavigate('dashboard')}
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
              onClick={() => onNavigate && onNavigate('readers')}
            >
              <div className="menu-item-left">
                <span>👥</span>
                <span>Quản lý Độc giả (Reader)</span>
              </div>
            </div>
            <div
              className="menu-item"
              onClick={() => onNavigate && onNavigate('writers')}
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

        {/* Chân Sidebar */}
        <div className="sidebar-footer">
          <div className="engine-box">
            <div className="engine-header">
              <span>AI Engine Core</span>
              <span className="engine-status">● Active</span>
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
        {/* Thanh Topbar trên cùng */}
        <header className="admin-topbar">
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Tìm kiếm tác phẩm, tác giả, tác vụ kiểm duyệt..."
              readOnly
            />
          </div>

          <div className="topbar-right">
            <div className="pill-online">
              <span>⚡</span>
              <span>Engine Online</span>
            </div>
            <button className="icon-btn" title="Thông báo">🔔</button>
            <button className="icon-btn" title="Chế độ sáng/tối">☀️</button>
            <div className="admin-user-chip">
              <div className="admin-avatar">A</div>
              <div>
                <div className="admin-info-name">Admin User</div>
                <div className="admin-info-role">Super Admin</div>
              </div>
            </div>
          </div>
        </header>

        {/* Nội dung chính của trang Dashboard */}
        <main className="dashboard-container">
          {/* Tiêu đề & Nút chức năng */}
          <div className="page-header">
            <div>
              <div className="telemetry-tag">
                <span className="telemetry-badge">TELEMETRY V2.4</span>
                <span className="telemetry-time">● Đồng bộ thời gian thực: 14:32:05</span>
              </div>
              <h1 className="page-title">Dashboard Tổng quan Hệ thống</h1>
              <p className="page-subtitle">
                Theo dõi số liệu vận hành thời gian thực, doanh thu và cảnh báo kiểm duyệt
              </p>
            </div>

            <div className="header-actions">
              <div className="action-row">
                <button className="btn-outline">📅 Tháng này (Tháng 10/2026) ▾</button>
                <button className="btn-excel">📥 Xuất Excel</button>
              </div>
              <button className="btn-refresh">🔄 Làm mới dữ liệu</button>
            </div>
          </div>

          {/* Hàng 4 Thẻ Thống Kê (KPI Cards) */}
          <div className="kpi-grid">
            {/* Card 1: Tổng User mới */}
            <div className="kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">Tổng User mới</div>
                  <div>
                    <span className="kpi-value">14,820</span>
                    <span className="kpi-unit">người</span>
                  </div>
                </div>
                <div className="kpi-icon" style={{ background: '#E3F2FD', color: '#1976D2' }}>
                  👤+
                </div>
              </div>
              <div>
                <div className="kpi-footer">
                  <span className="trend-up">↗ +12.5%</span>
                  <span>so với tháng trước</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '72%', background: '#0F172A' }} />
                </div>
              </div>
            </div>

            {/* Card 2: Tổng Doanh Thu (VNĐ) */}
            <div className="kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">Tổng Doanh thu (VNĐ)</div>
                  <div>
                    <span className="kpi-value blue">385,450,000</span>
                    <span className="kpi-unit">đ</span>
                  </div>
                </div>
                <div className="kpi-icon" style={{ background: '#E3F2FD', color: '#1976D2' }}>
                  💵
                </div>
              </div>
              <div>
                <div className="kpi-footer">
                  <span className="trend-up">↑ +18.2%</span>
                  <span>đạt 105% chỉ tiêu</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '88%', background: '#1976D2' }} />
                </div>
              </div>
            </div>

            {/* Card 3: Tổng số Xu lưu hành */}
            <div className="kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">Tổng số Xu lưu hành</div>
                  <div>
                    <span className="kpi-value purple">3,854,500</span>
                    <span className="kpi-unit">Xu</span>
                  </div>
                </div>
                <div className="kpi-icon" style={{ background: '#EDE7F6', color: '#7C4DFF' }}>
                  🪙
                </div>
              </div>
              <div>
                <div className="kpi-footer">
                  <span>Tỷ lệ: 1 Xu = 100 đ</span>
                  <span>Khả dụng: 84%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '84%', background: '#7C4DFF' }} />
                </div>
              </div>
            </div>

            {/* Card 4: Truyện & Chương chờ duyệt */}
            <div className="kpi-card alert-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">Truyện & Chương chờ duyệt</div>
                  <div>
                    <span className="kpi-value red">18</span>
                    <span className="kpi-unit">nội dung</span>
                  </div>
                </div>
                <div className="kpi-icon" style={{ background: '#FFEBEE', color: '#D32F2F' }}>
                  🛡️
                </div>
              </div>
              <div>
                <div className="alert-pill">⚠️ 5 cảnh báo vi phạm AI...</div>
                <div className="kpi-link">
                  <span>Chuyển sang kiểm duyệt (UI07)</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          </div>

          {/* Khối Biểu đồ cột so sánh Doanh thu Nạp tiền */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <div className="chart-title">
                  📊 Biểu đồ cột so sánh Doanh thu Nạp tiền theo từng tháng (Năm 2026)
                </div>
                <div className="chart-desc">
                  Dữ liệu tài chính hợp nhất từ cổng thanh toán Momo, VNPay & Chuyển khoản ngân hàng
                </div>
              </div>

              <div className="chart-legend">
                <div className="legend-item">
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      background: '#1976D2',
                      display: 'inline-block',
                      borderRadius: '2px',
                    }}
                  />
                  <span>Doanh thu thực thu</span>
                </div>
                <div className="legend-item">
                  <span
                    style={{
                      width: '10px',
                      height: '4px',
                      background: '#7C4DFF',
                      display: 'inline-block',
                      borderRadius: '2px',
                    }}
                  />
                  <span>Chỉ tiêu đề ra (KPI)</span>
                </div>
                <div className="total-10m-box">
                  Tổng 10 tháng: 2,184,300,000 đ
                </div>
              </div>
            </div>

            {/* Khu vực vẽ các cột */}
            <div className="bar-chart-area">
              {revenueByMonth.map((item, idx) => (
                <div className="bar-col" key={idx}>
                  {item.current && <div className="bar-tooltip">{item.value}</div>}
                  <div
                    className={`bar-pillar ${item.current ? 'current' : ''}`}
                    style={{ height: item.height }}
                    title={`${item.month}: ${item.value}`}
                  />
                </div>
              ))}
            </div>

            {/* Nhãn tháng T1 -> T10 */}
            <div className="bar-labels">
              {revenueByMonth.map((item, idx) => (
                <div
                  key={idx}
                  className={`bar-month-label ${item.current ? 'current' : ''}`}
                >
                  {item.month}
                </div>
              ))}
            </div>
          </div>

          {/* Hàng dưới: Top Truyện Doanh Thu Cao Nhất & Hoạt động Kiểm duyệt gần đây */}
          <div className="bottom-grid">
            {/* Cột trái: Top Truyện Doanh Thu Cao Nhất */}
            <div className="panel-card">
              <div>
                <div className="panel-header">
                  <div className="panel-title">
                    <span>🏆</span>
                    <span>Top Truyện Doanh Thu Cao Nhất</span>
                  </div>
                  <span className="panel-tag">T10/2026</span>
                </div>

                <div className="top-story-list">
                  {topStories.map((story) => (
                    <div className="story-item" key={story.rank}>
                      <div className="story-left">
                        <div className="rank-circle">{story.rank}</div>
                        <div
                          className="story-cover"
                          style={{ background: story.color }}
                        >
                          BÌA
                        </div>
                        <div>
                          <div className="story-name">{story.title}</div>
                          <div className="story-author">Tác giả: {story.author}</div>
                          <div className="story-revenue">
                            {story.revenueVnd}{' '}
                            <span className="story-coin">• {story.revenueCoin}</span>
                          </div>
                        </div>
                      </div>
                      <span style={{ color: '#2E7D32', fontWeight: 700 }}>
                        {story.trend === 'up' ? '↗' : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button className="btn-full-width">Xem bảng xếp hạng đầy đủ ›</button>
            </div>

            {/* Cột phải: Hoạt động AI Kiểm duyệt gần đây */}
            <div className="panel-card">
              <div>
                <div className="panel-header">
                  <div className="panel-title">
                    <span>🤖</span>
                    <span>Hoạt động AI Kiểm duyệt gần đây</span>
                  </div>
                  <span className="panel-tag purple">⚡ Mô hình: Sentinel-AI v2.4</span>
                </div>

                <table className="mod-table">
                  <thead>
                    <tr>
                      <th>Bộ truyện & Chương</th>
                      <th>Tác giả</th>
                      <th>Điểm tin cậy AI</th>
                      <th>Trạng thái xử lý</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentModerations.map((mod, index) => (
                      <tr key={index}>
                        <td>
                          <div className="mod-story-title">{mod.storyTitle}</div>
                          <div className="mod-chapter-sub">{mod.chapterInfo}</div>
                        </td>
                        <td style={{ fontWeight: 500, color: '#334155' }}>{mod.author}</td>
                        <td>
                          <div className="score-badge">
                            <span
                              style={{
                                color:
                                  mod.aiType === 'danger'
                                    ? '#D32F2F'
                                    : mod.aiType === 'success'
                                    ? '#2E7D32'
                                    : '#ED6C02',
                              }}
                            >
                              {mod.aiScore}
                            </span>
                            <span className={`badge-pill ${mod.aiType}`}>
                              {mod.aiLabel}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge-pill ${mod.statusType}`}>
                            {mod.statusText}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mod-footer">
                <span className="mod-count-text">
                  Hiển thị 4 trong tổng số 18 tác vụ xếp hàng
                </span>
                <button className="btn-purple">Xem tất cả cảnh báo AI (18) →</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
