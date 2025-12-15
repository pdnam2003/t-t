import React, { useState, useEffect } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { reportApi } from '../../../../services/api';

// Đăng ký các thành phần cần thiết
ChartJS.register(ArcElement, Title, Tooltip, Legend);

const CompletionChart = ({ year = new Date().getFullYear() }) => {
  // Mặc định chọn tháng hiện tại hoặc tháng 1
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1 || 1); 
  const [ratioData, setRatioData] = useState({ completed: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await reportApi.getCompletionRatio(year, selectedMonth);
        setRatioData(data);
      } catch (error) {
        console.error("Lỗi khi tải tỷ lệ hoàn thành:", error);
        setRatioData({ completed: 0, total: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year, selectedMonth]);

  const completionCount = ratioData.completed;
  const totalCount = ratioData.total;
  const pendingCount = totalCount > 0 ? totalCount - completionCount : 0;
  const completionPercentage = totalCount > 0 ? ((completionCount / totalCount) * 100).toFixed(1) : 0;
  const pendingPercentage = (100 - completionPercentage).toFixed(1);

  const chartData = {
    labels: [
      `Hoàn thành (${completionPercentage}%)`, 
      `Chưa/Hủy (${pendingPercentage}%)`
    ],
    datasets: [
      {
        data: [completionCount, pendingCount],
        backgroundColor: ['#28a745', '#dc3545'], // Xanh lá (Hoàn thành), Đỏ (Chưa/Hủy)
        hoverBackgroundColor: ['#1e7e34', '#c82333'],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true, 
    plugins: {
        title: {
            display: true,
            text: `Tỷ Lệ Hoàn Thành Cuộc Hẹn (Tháng ${selectedMonth}/${year})`,
        }
    }
  };

  return (
    <div className="completion-chart-container">
      <div className="controls">
        <label htmlFor="month-select">Xem Tháng:</label>
        <select
          id="month-select"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
        >
          {[...Array(12).keys()].map(i => (
            <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div>Đang tải tỷ lệ...</div>
      ) : totalCount === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            Không có cuộc hẹn nào trong tháng {selectedMonth}.
        </div>
      ) : (
        <>
          <Doughnut data={chartData} options={chartOptions} />
          <div className="completion-info">
            Tổng Cuộc Hẹn: **{totalCount}** | Hoàn thành: **{completionCount}**
          </div>
        </>
      )}
    </div>
  );
};

export default CompletionChart;