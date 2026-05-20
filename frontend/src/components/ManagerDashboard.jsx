// src/components/ManagerDashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend 
} from 'chart.js';
import { Pie, Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function ManagerDashboard() {
  const [metrics, setMetrics] = useState({ 
    totalCount: 0, 
    acceptedCount: 0, 
    rejectedCount: 0, 
    pendingCount: 0, // NEW: Added Pending Count
    acceptedAmount: 0, 
    rejectedAmount: 0,
    pendingAmount: 0 
  });
  
  const [stackedData, setStackedData] = useState({ labels: [], datasets: [] });
  const [doughnutData, setDoughnutData] = useState({ labels: [], datasets: [] });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/transactions/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      calculateMetrics(response.data);
      prepareCharts(response.data);
    } catch (err) {
      console.error("Error fetching system analytics:", err);
    }
  };

  const calculateMetrics = (data) => {
    if (data.length === 0) return;

    let totalC = data.length;
    let accC = 0, rejC = 0, penC = 0; // NEW: Added penC variable
    let accA = 0, rejA = 0, penA = 0;

    data.forEach(tx => {
      if (tx.status === 'ACCEPTED') {
        accC++;
        accA += tx.amount;
      } else if (tx.status === 'REJECTED') {
        rejC++;
        rejA += tx.amount;
      } else if (tx.status === 'PENDING') {
        penC++; // NEW: Increment pending count
        penA += tx.amount;
      }
    });

    setMetrics({ 
      totalCount: totalC, 
      acceptedCount: accC, 
      rejectedCount: rejC, 
      pendingCount: penC, // NEW: Save to state
      acceptedAmount: accA, 
      rejectedAmount: rejA,
      pendingAmount: penA
    });
  };

  const prepareCharts = (data) => {
    // 1. Stacked Bar: Operator Performance (Accepted vs Rejected counts)
    const operators = [...new Set(data.map(tx => tx.createdBy))];
    const acceptedData = operators.map(op => data.filter(tx => tx.createdBy === op && tx.status === 'ACCEPTED').length);
    const rejectedData = operators.map(op => data.filter(tx => tx.createdBy === op && tx.status === 'REJECTED').length);

    setStackedData({
      labels: operators,
      datasets: [
        { label: 'Accepted', data: acceptedData, backgroundColor: '#10B981' }, // Emerald
        { label: 'Rejected', data: rejectedData, backgroundColor: '#EF4444' }  // Rose
      ]
    });

    // 2. Doughnut: System Pipeline Status (Counts)
    const pending = data.filter(tx => tx.status === 'PENDING').length;
    const accepted = data.filter(tx => tx.status === 'ACCEPTED').length;
    const rejected = data.filter(tx => tx.status === 'REJECTED').length;

    setDoughnutData({
      labels: ['Pending', 'Accepted', 'Rejected'],
      datasets: [{
        data: [pending, accepted, rejected],
        backgroundColor: ['#F59E0B', '#10B981', '#EF4444'], // Amber, Emerald, Rose
        borderWidth: 0,
      }]
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate dynamic width based on the number of operators for the bar chart
  const dynamicChartWidth = Math.max((stackedData.labels?.length || 0) * 60, 600);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
      </div>

      {/* 6 CORE METRIC CARDS (Updated grid layout for 6 items) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <ManagerCard title="Total Transactions" value={metrics.totalCount} icon="📂" color="gray" />
        <ManagerCard title="Accepted Transactions" value={metrics.acceptedCount} icon="✅" color="emerald" />
        <ManagerCard title="Pending Transactions" value={metrics.pendingCount} icon="⏳" color="amber" /> {/* NEW CARD */}
        <ManagerCard title="Rejected Transactions" value={metrics.rejectedCount} icon="❌" color="rose" />
        <ManagerCard title="Cleared Capital" value={`$${metrics.acceptedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon="💰" color="emerald" />
        <ManagerCard title="Rejected Capital" value={`$${metrics.rejectedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon="📉" color="rose" />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Stacked Bar Chart with Horizontal Scroll */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-gray-800 mb-4">Operator Accuracy Audit</h3>
          <p className="text-xs text-gray-500 mb-4">Compares volume of accepted vs rejected files per staff member.</p>
          
          {/* Scrollable Container */}
          <div className="overflow-x-auto pb-4">
            <div style={{ height: '280px', minWidth: `${dynamicChartWidth}px` }}>
              {stackedData.labels?.length > 0 ? (
                <Bar 
                  data={stackedData} 
                  options={{ 
                    maintainAspectRatio: false, 
                    scales: { x: { stacked: true }, y: { stacked: true } }
                  }} 
                />
              ) : <EmptyState />}
            </div>
          </div>
        </div>

        {/* System Doughnut with Adjacent Amounts */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h3 className="font-bold text-gray-800 mb-4">Macro Pipeline Status</h3>
          <div className="flex flex-col items-center justify-center flex-grow gap-6">
            
            {/* The Chart */}
            <div style={{ height: '180px', width: '100%' }} className="flex justify-center">
              {doughnutData.labels?.length > 0 ? (
                <Doughnut 
                  data={doughnutData} 
                  options={{ maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } }} 
                />
              ) : <EmptyState />}
            </div>

            {/* The Amounts List */}
            <div className="w-full space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2 text-gray-600 font-medium">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Accepted
                </span>
                <span className="font-bold text-gray-900">${metrics.acceptedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2 text-gray-600 font-medium">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span> Pending
                </span>
                <span className="font-bold text-gray-900">${metrics.pendingAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2 text-gray-600 font-medium">
                  <span className="w-3 h-3 rounded-full bg-rose-500"></span> Rejected
                </span>
                <span className="font-bold text-gray-900">${metrics.rejectedAmount.toLocaleString()}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

const EmptyState = () => <div className="h-full flex items-center justify-center text-gray-400 italic">No transactions to chart.</div>;

const ManagerCard = ({ title, value, icon, color }) => {
  const colorMap = {
    gray: 'text-gray-900',
    emerald: 'text-emerald-700',
    rose: 'text-rose-700',
    amber: 'text-amber-600' // NEW: Added amber to the color map
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{title}</span>
        <span className="text-xl opacity-80">{icon}</span>
      </div>
      <p className={`text-2xl font-black truncate ${colorMap[color]}`}>{value}</p>
    </div>
  );
};

export default ManagerDashboard;