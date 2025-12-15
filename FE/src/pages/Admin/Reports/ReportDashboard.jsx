// src/components/dashboard/ReportDashboard.jsx

import React, { useState } from 'react';
import RevenueChart from './BarCharts/RevenueChart';
import PatientStatsChart from './BarCharts/PatientStatsChart';
import CompletionChart from './PieChart/CompletionChart';

// Import file SCSS chính
import './ReportDashboard.scss'; 

const ReportDashboard = () => {
    const currentYear = new Date().getFullYear();
    const [reportYear, setReportYear] = useState(currentYear);

    return (
        <div className="report-dashboard">
            <header className="dashboard-header">
                <h1>📊 Dashboard Báo Cáo Y Tế</h1>
                <div className="year-selector">
                    <label>Chọn Năm Báo Cáo:</label>
                    <select 
                        value={reportYear} 
                        onChange={(e) => setReportYear(parseInt(e.target.value))}
                    >
                        {/* Tùy chọn năm */}
                        <option value={currentYear}>{currentYear}</option>
                        <option value={currentYear - 1}>{currentYear - 1}</option>
                    </select>
                </div>
            </header>

            <div className="dashboard-grid">
                
                {/* 1. Biểu đồ Cột - Doanh Thu (Chiếm toàn bộ chiều rộng) */}
                <div className="chart-card full-width">
                    <h3>💰 Doanh Thu Hàng Tháng</h3>
                    <RevenueChart year={reportYear} />
                </div>

                {/* 2. Biểu đồ Tròn - Tỷ Lệ Hoàn Thành (Chiếm nửa chiều rộng) */}
                <div className="chart-card half-width">
                    <h3>🗓️ Tỷ Lệ Hoàn Thành Cuộc Hẹn</h3>
                    {/* Component này sẽ chứa logic chọn tháng bên trong */}
                    <CompletionChart year={reportYear} /> 
                </div>

                {/* 3. Biểu đồ Cột - Thống Kê Bệnh Nhân (Chiếm nửa chiều rộng) */}
                <div className="chart-card half-width">
                    <h3>👥 Thống Kê Bệnh Nhân</h3>
                    <PatientStatsChart year={reportYear} />
                </div>
            </div>
        </div>
    );
};

export default ReportDashboard;