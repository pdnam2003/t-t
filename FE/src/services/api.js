import React, { useState, useEffect } from 'react';
import { reportApi } from './api'; // Giả sử đây là nơi import reportApi
import { Bar } from 'react-chartjs-2'; // Giả sử dùng Chart.js
import { formatCurrency } from '../utils/helpers'; // Hàm format tiền tệ

const RevenueChart = ({ year = 2025 }) => {
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Gọi API lấy doanh thu hàng tháng
        const data = await reportApi.getMonthlyRevenue(year);
        
        // Chuyển đổi dữ liệu cho biểu đồ
        const monthlyRevenue = data.map(item => ({
          month: item.month, // Số tháng
          revenue: item.totalRevenue * 50 // Áp dụng công thức: Tổng phí đã thu * 50
        }));

        setRevenueData(monthlyRevenue);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu doanh thu:", error);
        setRevenueData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year]);

  if (loading) return <div>Đang tải dữ liệu doanh thu...</div>;

  const chartData = {
    labels: revenueData.map(item => `Tháng ${item.month}`),
    datasets: [
      {
        label: `Doanh thu năm ${year} (Đơn vị: VNĐ)`,
        data: revenueData.map(item => item.revenue),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
        title: {
            display: true,
            text: `Doanh Thu Hàng Tháng (Năm ${year})`,
        },
        tooltip: {
            callbacks: {
                label: function(context) {
                    let label = context.dataset.label || '';
                    if (label) {
                        label += ': ';
                    }
                    if (context.parsed.y !== null) {
                        // Format số tiền lớn
                        label += formatCurrency(context.parsed.y);
                    }
                    return label;
                }
            }
        }
    },
    scales: {
        y: {
            beginAtZero: true,
            title: {
                display: true,
                text: 'Doanh thu (VNĐ)'
            },
            ticks: {
                // Định dạng trục Y
                callback: function(value) {
                    return formatCurrency(value, false);
                }
            }
        }
    }
  };

  return (
    <div className="chart-container">
      <h3>Doanh Thu Hàng Tháng</h3>
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default RevenueChart;