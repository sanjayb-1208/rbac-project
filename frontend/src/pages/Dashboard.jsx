// src/components/Dashboard.jsx
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import OperatorDashboard from '../components/OperatorDashboard';
import ManagerDashboard from '../components/ManagerDashboard';

function Dashboard() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {role === 'OPERATOR' || role === 'ROLE_OPERATOR' ? (
          <OperatorDashboard />
        ) : role === 'MANAGER' || role === 'ROLE_MANAGER' ? (
          <ManagerDashboard />
        ) : (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded shadow-sm">
            <h3 className="text-sm font-bold text-yellow-800">Admin Account Detected</h3>
            <p className="text-xs text-yellow-700 mt-1">Please use the Admin Control Panel to manage platform configurations.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;