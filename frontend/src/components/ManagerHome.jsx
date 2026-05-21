import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function ManagerHome() {
  const { user } = useContext(AuthContext);

  const [transactions, setTransactions] = useState([]);
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(false);

  // --- 1. READ: Fetch ALL transactions in the system ---
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/transactions/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // NEW SORTING: Sort by 'createdAt' (Newest transactions at the top)
      const sortedData = response.data.sort((a, b) => {
        // We use new Date() to ensure strings are converted to math-friendly timestamps
        return new Date(b.createdAt) - new Date(a.createdAt); 
      });
      setLoading(false);
      setTransactions(sortedData);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // --- 2. UPDATE: Accept or Reject a transaction ---
  const handleReview = async (id, newStatus) => {
    if (!window.confirm(`Are you sure you want to mark this transaction as ${newStatus}?`)) {
      return;
    }

    setActionError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/transactions/review/${id}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchTransactions(); // Refresh the table instantly
    } catch (err) {
      setActionError(err.response?.data || "An error occurred while reviewing.");
    }
  };

  // Helper to color-code the status badge
  const getStatusBadge = (status) => {
    switch(status) {
      case 'ACCEPTED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800'; // PENDING
    }
  };

  return (
    <div className="p-8 relative max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manager Workspace</h2>
        <p className="text-gray-600 text-sm mt-1">Review and manage all company transactions chronologically.</p>
      </div>

      {actionError && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded shadow-sm font-semibold">
          {actionError}
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-white shadow rounded-lg overflow-x-auto border border-gray-200">
        <table className="min-w-full text-left border-collapse">
          <thead className="bg-gray-800 border-b border-gray-200 text-white">
            <tr>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Date</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">ID</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Operator</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Amount ($)</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Receiver</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Description</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Status</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider text-right">Review Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {(loading === false) ? transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                
                {/* NEW DATE COLUMN */}
                <td className="px-4 py-4 text-gray-700 text-sm whitespace-nowrap">
                  {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : 'N/A'}
                  <div className="text-xs text-gray-400">
                    {tx.createdAt ? new Date(tx.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                  </div>
                </td>

                <td className="px-4 py-4 text-gray-500 font-mono text-xs">{tx.id.substring(0, 8)}...</td>
                
                <td className="px-4 py-4 font-bold text-blue-600 text-sm">
                  @{tx.createdBy}
                </td>

                <td className="px-4 py-4 font-medium text-gray-900">
                  ${tx.amount.toFixed(2)}
                </td>

                <td className="px-4 py-4 text-gray-800">
                  {tx.receiver}
                </td>

                <td className="px-4 py-4 text-gray-600 text-sm">
                  {tx.description}
                </td>
                
                <td className="px-4 py-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusBadge(tx.status)}`}>
                    {tx.status}
                  </span>
                </td>
                
                {/* ACTIONS COLUMN */}
                <td className="px-4 py-4 text-right space-x-2 whitespace-nowrap">
                  {tx.status === 'PENDING' ? (
                    <>
                      <button 
                        onClick={() => handleReview(tx.id, 'ACCEPTED')} 
                        className="text-white bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded text-sm font-bold transition shadow-sm"
                      >
                        Accept
                      </button>
                      <button 
                        onClick={() => handleReview(tx.id, 'REJECTED')} 
                        className="text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded text-sm font-bold transition shadow-sm"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider italic">
                      Reviewed
                    </span>
                  )}
                </td>
              </tr>
            )) : <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-gray-500 font-semibold text-lg">
                  Loading...
                </td>
              </tr>}
            
            {loading === false && transactions.length === 0 && (
              <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-gray-500 font-semibold text-lg">
                  No transactions are there...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManagerHome;