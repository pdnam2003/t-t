import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
//npm install react-chartjs-2 chart.js de chay cai o tren
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { reportApi } from '../../../../services/api';

// Đăng ký các thành phần cần thiết
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RevenueChart = ({ year = new Date().getFullYear() }) => {
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await reportApi.getMonthlyRevenue(year);
        
        // --- LOGIC XỬ LÝ DỮ LIỆU ---
        const monthlyRevenue = data.map(item => ({
          month: item.month,
          // Áp dụng công thức: Tổng phí đã thu * 50
          revenue: (item.totalRevenue || 0) * 50 
        }));

        setRevenueData(monthlyRevenue.sort((a, b) => a.month - b.month)); // Sắp xếp theo tháng
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu doanh thu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year]);

  if (loading) return <div>Đang tải dữ liệu doanh thu...</div>;
  if (revenueData.length === 0) return <div>Không có dữ liệu doanh thu cho năm {year}.</div>;

  const chartData = {
    labels: revenueData.map(item => `T${item.month}`),
    datasets: [
      {
        label: `Doanh thu đã thu (${formatCurrency(50)}/phí) (VNĐ)`,
        data: revenueData.map(item => item.revenue),
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Cho phép tùy chỉnh chiều cao trong CSS
    plugins: {
        title: {
            display: true,
            text: `Doanh Thu Hàng Tháng (Năm ${year})`,
        },
        legend: {
            position: 'top',
        },
        tooltip: {
            callbacks: {
                label: (context) => {
                    let label = context.dataset.label || '';
                    if (context.parsed.y !== null) {
                        label = ` ${formatCurrency(context.parsed.y)}`;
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
                callback: (value) => formatCurrency(value, false)
            }
        }
    }
  };

  return (
    <div className="bar-chart-container">
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default RevenueChart;