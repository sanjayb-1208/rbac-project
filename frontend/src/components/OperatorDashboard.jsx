// src/components/OperatorDashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Chart as ChartJS, Title, Tooltip, Legend, ArcElement 
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(Title, Tooltip, Legend, ArcElement);

function OperatorDashboard() {
  const [transactions, setTransactions] = useState([]);
  const [metrics, setMetrics] = useState({ 
    totalAmount: 0, 
    acceptedCount: 0, // NEW: Added Accepted Count
    pendingCount: 0, 
    rejectedCount: 0, 
    approvalRate: 0,
    acceptedAmount: 0, 
    pendingAmount: 0,
    rejectedAmount: 0
  });
  const [doughnutData, setDoughnutData] = useState({ labels: [], datasets: [] });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/transactions/my-transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Sort to show newest first in the table
      const data = response.data.reverse(); 
      setTransactions(data);
      calculateMetrics(data);
      prepareCharts(data);
    } catch (err) {
      console.error("Error fetching operator transactions:", err);
    }
  };

  const calculateMetrics = (data) => {
    let total = 0, acceptedC = 0, pending = 0, rejected = 0, reviewed = 0;
    let accTotal = 0, penTotal = 0, rejTotal = 0;

    data.forEach(tx => {
      total += tx.amount;
      if (tx.status === 'PENDING') {
        pending++;
        penTotal += tx.amount;
      } else {
        reviewed++;
        if (tx.status === 'ACCEPTED') {
          acceptedC++; // NEW: Increment accepted count
          accTotal += tx.amount;
        }
        if (tx.status === 'REJECTED') {
          rejected++;
          rejTotal += tx.amount;
        }
      }
    });

    const rate = reviewed > 0 ? ((reviewed - rejected) / reviewed) * 100 : 100;

    setMetrics({ 
      totalAmount: total, 
      acceptedCount: acceptedC, // NEW: Save to state
      pendingCount: pending, 
      rejectedCount: rejected, 
      approvalRate: Math.round(rate),
      acceptedAmount: accTotal, 
      pendingAmount: penTotal,
      rejectedAmount: rejTotal
    });
  };

  const prepareCharts = (data) => {
    let pendingC = 0, acceptedC = 0, rejectedC = 0;

    data.forEach(tx => {
      if (tx.status === 'PENDING') pendingC++;
      if (tx.status === 'ACCEPTED') acceptedC++;
      if (tx.status === 'REJECTED') rejectedC++;
    });

    setDoughnutData({
      labels: ['Pending', 'Accepted', 'Rejected'],
      datasets: [{
        data: [pendingC, acceptedC, rejectedC],
        backgroundColor: ['#F59E0B', '#10B981', '#EF4444'], // Amber, Emerald, Rose
        borderWidth: 0,
      }]
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Operator Dashboard</h1>
      </div>

      {/* METRIC CARDS (Updated to 5 columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-5">
        <MetricCard title="Total Volume" value={`$${metrics.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon="💰" color="blue" />
        <MetricCard title="Accepted" value={metrics.acceptedCount} icon="✅" color="emerald" /> {/* NEW CARD */}
        <MetricCard title="Pending" value={metrics.pendingCount} icon="⏳" color="amber" />
        <MetricCard title="Rejected" value={metrics.rejectedCount} icon="⚠️" color="rose" />
        <MetricCard title="Approval Rate" value={`${metrics.approvalRate}%`} icon="🎯" color="blue" />
      </div>

      {/* CHARTS & INSIGHTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pipeline Health Doughnut */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
          <h3 className="font-bold text-gray-800 mb-4 self-start">Pipeline Health</h3>
          <div style={{ height: '250px', width: '100%' }} className="flex justify-center">
            {doughnutData.labels?.length > 0 ? (
              <Doughnut 
                data={doughnutData} 
                options={{ maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom' } } }} 
              />
            ) : <EmptyState />}
          </div>
        </div>

        {/* Capital Insights amounts */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center">
          <h3 className="font-bold text-gray-800 mb-6">Capital Insights</h3>
          <div className="space-y-4">
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                <span className="text-gray-600 font-medium">Accepted Capital</span>
              </div>
              <span className="text-xl font-bold text-gray-900">
                ${metrics.acceptedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                <span className="text-gray-600 font-medium">Pending Capital</span>
              </div>
              <span className="text-xl font-bold text-gray-900">
                ${metrics.pendingAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-rose-500"></div>
                <span className="text-gray-600 font-medium">Rejected Capital</span>
              </div>
              <span className="text-xl font-bold text-gray-900">
                ${metrics.rejectedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* ACTIONABLE TABLE */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-bold text-gray-800">Recent Submissions</h3>
        </div>
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-white">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase">Receiver</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase">Description</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {transactions.slice(0, 5).map((tx) => (
              <tr key={tx.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{tx.receiver}</td>
                <td className="px-6 py-4 text-gray-500 truncate max-w-xs">{tx.description}</td>
                <td className="px-6 py-4 font-medium">
                  ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    tx.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
                    tx.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-400">No transactions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const EmptyState = () => <div className="h-full flex items-center justify-center text-gray-400 italic">No data to chart.</div>;

const MetricCard = ({ title, value, icon, color }) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600'
  };
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
      <div className={`text-3xl p-3 rounded-full ${colorMap[color]}`}>{icon}</div>
      <div>
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{title}</span>
        <p className="text-2xl font-extrabold text-gray-900 leading-none mt-1">{value}</p>
      </div>
    </div>
  );
};

export default OperatorDashboard;