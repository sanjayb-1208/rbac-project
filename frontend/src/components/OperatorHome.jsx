import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function OperatorHome() {
  const { user } = useContext(AuthContext);

  // Main state
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Create Transaction State
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [newTx, setNewTx] = useState({ amount: '', receiver: '', description: '' });
  const [formError, setFormError] = useState('');

  // Edit Transaction State
  const [editingTxId, setEditingTxId] = useState(null);
  const [editTx, setEditTx] = useState({ amount: '', receiver: '', description: '' });
  const [actionError, setActionError] = useState('');

  // --- 1. READ: Fetch ONLY this operator's transactions ---
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/transactions/my-transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLoading(false);
      setTransactions(response.data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // --- 2. CREATE: Submit a new transaction ---
  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/transactions/create', newTx, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsPanelOpen(false);
      setNewTx({ amount: '', receiver: '', description: '' });
      fetchTransactions(); 
    } catch (err) {
      setFormError(err.response?.data || "An error occurred while creating the transaction.");
    }
  };

  // --- 3. UPDATE: Save edits to a REJECTED transaction ---
  const handleUpdateTransaction = async (id) => {
    if (!editTx.amount || !editTx.receiver.trim() || !editTx.description.trim()) {
      setActionError("All fields are required.");
      return;
    }

    setActionError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/transactions/update/${id}`, 
        editTx, // Send the updated amount, receiver, and description
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setEditingTxId(null);
      fetchTransactions();
    } catch (err) {
      setActionError(err.response?.data || "An error occurred while updating.");
    }
  };

  // Helper to start editing a row
  const startEditing = (tx) => {
    setEditingTxId(tx.id);
    setEditTx({ amount: tx.amount, receiver: tx.receiver, description: tx.description });
    setActionError('');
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Operator Workspace</h2>
          <p className="text-gray-600 text-sm mt-1">Manage your pending and reviewed transactions.</p>
        </div>
        <button 
          onClick={() => { setIsPanelOpen(true); setFormError(''); }}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded font-bold shadow transition-colors"
        >
          + New Transaction
        </button>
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
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">ID</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Amount ($)</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Receiver</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Description</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider">Status</th>
              <th className="px-4 py-4 text-sm font-semibold uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 text-gray-500 font-mono text-xs">{tx.id.substring(0, 8)}...</td>
                
                {/* DYNAMIC COLUMNS: Input fields if editing, plain text if not */}
                <td className="px-4 py-4 font-medium text-gray-900">
                  {editingTxId === tx.id ? (
                    <input type="number" value={editTx.amount} onChange={(e) => setEditTx({...editTx, amount: e.target.value})} className="border border-blue-400 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 w-24" />
                  ) : (
                    `$${tx.amount.toFixed(2)}`
                  )}
                </td>

                <td className="px-4 py-4 text-gray-800">
                  {editingTxId === tx.id ? (
                    <input type="text" value={editTx.receiver} onChange={(e) => setEditTx({...editTx, receiver: e.target.value})} className="border border-blue-400 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 w-full" />
                  ) : (
                    tx.receiver
                  )}
                </td>

                <td className="px-4 py-4 text-gray-600 text-sm">
                  {editingTxId === tx.id ? (
                    <input type="text" value={editTx.description} onChange={(e) => setEditTx({...editTx, description: e.target.value})} className="border border-blue-400 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 w-full" />
                  ) : (
                    tx.description
                  )}
                </td>
                
                <td className="px-4 py-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusBadge(tx.status)}`}>
                    {tx.status}
                  </span>
                </td>
                
                {/* ACTIONS COLUMN */}
                <td className="px-4 py-4 text-right space-x-2 whitespace-nowrap">
                  {editingTxId === tx.id ? (
                    <>
                      <button onClick={() => handleUpdateTransaction(tx.id)} className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-sm font-semibold transition">Save</button>
                      <button onClick={() => setEditingTxId(null)} className="text-gray-600 bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded text-sm font-semibold transition">Cancel</button>
                    </>
                  ) : (
                    // SECURITY CHECK: Only render the "Edit" button if status is REJECTED!
                    tx.status === 'REJECTED' ? (
                      <button onClick={() => startEditing(tx)} className="text-white bg-yellow-500 hover:bg-yellow-600 px-3 py-1 rounded text-sm font-semibold transition shadow-sm">Edit</button>
                    ) : (
                      <span className="text-gray-400 text-xs italic">Locked</span>
                    )
                  )}
                </td>
              </tr>
            ))}
            
            {loading === false ?transactions.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500 font-semibold text-lg">
                    No Transaction are there...
                </td>
              </tr>
            ) : <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500 font-semibold text-lg">
                    Loading...
                </td>
              </tr>}
          </tbody>
        </table>
      </div>

      {/* CREATE TRANSACTION PANEL */}
      {isPanelOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-2xl">
            <h3 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">New Transaction</h3>
            
            {formError && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded mb-6 text-sm font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateTransaction} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Amount ($)</label>
                <input 
                  type="number" step="0.01" required
                  value={newTx.amount}
                  onChange={(e) => setNewTx({...newTx, amount: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="e.g. 1500.00"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Receiver Name</label>
                <input 
                  type="text" required
                  value={newTx.receiver}
                  onChange={(e) => setNewTx({...newTx, receiver: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="e.g. ACME Corp"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea 
                  required rows="3"
                  value={newTx.description}
                  onChange={(e) => setNewTx({...newTx, description: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition resize-none"
                  placeholder="Payment for software services..."
                ></textarea>
              </div>

              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => { setIsPanelOpen(false); setFormError(''); }} className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-lg font-bold hover:bg-gray-300 transition">Cancel</button>
                <button type="submit" className="flex-1 bg-green-600 text-white py-2.5 rounded-lg font-bold hover:bg-green-700 transition shadow-md">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OperatorHome;