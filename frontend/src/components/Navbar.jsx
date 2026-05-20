import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom'; // Added useLocation and Link

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation(); // Gets the current URL path

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Helper to check if the user is allowed to see the dashboard links
  const canSeeDashboard = user.role.includes('MANAGER') || user.role.includes('OPERATOR');

  return (
    <nav className="bg-gray-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* LEFT SIDE: Logo & Navigation Links */}
          <div className="flex items-center gap-8">
            <div className="font-bold text-xl tracking-wide text-blue-400">RBAC System</div>
            
            {/* Conditional Navigation Menu */}
            {canSeeDashboard && (
              <div className="hidden md:flex space-x-4">
                <Link 
                  to="/home" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === '/home' 
                      ? 'bg-gray-900 text-white' // Active state
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white' // Inactive state
                  }`}
                >
                  Workspace
                </Link>
                
                <Link 
                  to="/dashboard" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === '/dashboard' 
                      ? 'bg-gray-900 text-white' // Active state
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white' // Inactive state
                  }`}
                >
                  Analytics Dashboard
                </Link>
              </div>
            )}
          </div>
          
          {/* RIGHT SIDE: User Info & Logout */}
          <div className="flex items-center gap-6">
            <div className="text-sm hidden sm:block">
              <span className="text-gray-400">User:</span> <span className="font-semibold">{user.sub}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Role:</span>{' '}
              <span className="font-semibold text-blue-400">{user.role.replace('ROLE_', '')}</span>
            </div>
            
            <button 
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-bold transition-colors shadow-sm"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;