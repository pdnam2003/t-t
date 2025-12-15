import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
// Cần import các thành phần của Chart.js
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { reportApi } from '../../../../services/api';

// Đăng ký các thành phần cần thiết
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const PatientStatsChart = ({ year = new Date().getFullYear() }) => {
  const [patientStats, setPatientStats] = useState({ monthlyNewPatients: [], totalConsultedPatients: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await reportApi.getPatientStats(year);
        setPatientStats(data);
      } catch (error) {
        console.error("Lỗi khi tải thống kê bệnh nhân:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year]);

  if (loading) return <div>Đang tải thống kê bệnh nhân...</div>;
  
  const monthlyNewPatients = patientStats.monthlyNewPatients.sort((a, b) => a.month - b.month);
  const totalConsultedPatients = patientStats.totalConsultedPatients;

  // Giả định dữ liệu tháng đầy đủ (1-12)
  const fullYearData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const monthlyData = monthlyNewPatients.find(item => item.month === month);
    return {
      month: month,
      newCount: monthlyData ? monthlyData.count : 0
    };
  });
  
  // Tính lũy kế tổng bệnh nhân đã tư vấn (theo tháng)
  let cumulativeCount = 0;
  const cumulativeData = fullYearData.map(item => {
    cumulativeCount += item.newCount;
    return cumulativeCount;
  });

  const chartData = {
    labels: fullYearData.map(item => `T${item.month}`),
    datasets: [
        {
            label: `Số bệnh nhân mới trong tháng`,
            data: fullYearData.map(item => item.newCount),
            backgroundColor: 'rgba(54, 162, 235, 0.8)', // Xanh dương
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
        },
        {
            label: `Tổng bệnh nhân lũy kế (Tới tháng đó)`,
            data: cumulativeData,
            backgroundColor: 'rgba(255, 99, 132, 0.8)', // Đỏ
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1,
        }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        title: {
            display: true,
            text: `Số Bệnh Nhân Mới và Tổng Lũy Kế (Năm ${year})`,
        },
        legend: {
            position: 'top',
        }
    },
    scales: {
        y: {
            beginAtZero: true,
            title: {
                display: true,
                text: 'Số lượng bệnh nhân'
            },
            ticks: {
                stepSize: 1
            }
        },
    }
  };

  return (
    <div className="bar-chart-container">
      <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
          Tổng Bệnh Nhân Đã Từng Tư Vấn: **{totalConsultedPatients}**
      </p>
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default PatientStatsChart;