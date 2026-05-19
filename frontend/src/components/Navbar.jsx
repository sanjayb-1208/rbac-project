import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useContext(AuthContext);

  // If there's no user, don't render the navbar (e.g., on the login screen)
  if (!user) return null;

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md flex justify-between items-center">
      <div className="font-bold text-xl tracking-wide">RBAC System</div>
      
      <div className="flex items-center gap-6">
        <div className="text-sm">
          <span className="text-gray-400">User:</span> <span className="font-semibold">{user.sub}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-400">Role:</span> <span className="font-semibold text-blue-400">{user.role}</span>
        </div>
        
        <button 
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-bold transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;