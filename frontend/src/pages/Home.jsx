import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom'; // 1. Use the Navigate component instead of useNavigate
import Navbar from '../components/Navbar';
import AdminHome from '../components/AdminHome';
import ManagerHome from '../components/ManagerHome';
import OperatorHome from '../components/OperatorHome';

function Home() {
  const { user, loading } = useContext(AuthContext); // Added loading from your context!

  // 1. Wait a split second for context to check local storage
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-xl text-gray-500">Loading...</div>;
  }

  // 2. THE BOUNCER: If there's no user, safely kick them out and STOP the code
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Because we used 'return' above, this line is now 100% safe!
  const role = user.role;

  // Dynamic Rendering logic
  const renderDashboard = () => {
    if (role === 'ADMIN' || role === 'ROLE_ADMIN') return <AdminHome />;
    if (role === 'MANAGER' || role === 'ROLE_MANAGER') return <ManagerHome />;
    if (role === 'OPERATOR' || role === 'ROLE_OPERATOR') return <OperatorHome />;
    
    return <div className="p-8 text-red-500 font-bold text-center mt-10">Error: Unknown Role</div>;
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <Navbar />
      <main>
        {renderDashboard()}
      </main>
    </div>
  );
}

export default Home;