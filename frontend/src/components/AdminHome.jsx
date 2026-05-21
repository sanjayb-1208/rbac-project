import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function AdminHome() {
  // Grab the current logged-in user and the logout function from Context!
  const { user, logout } = useContext(AuthContext);

  // Main state
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Create User State
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'OPERATOR' });
  const [formError, setFormError] = useState('');

  // Edit User State
  const [editingUserId, setEditingUserId] = useState(null);
  const [editUsername, setEditUsername] = useState('');
  const [actionError, setActionError] = useState('');

  // --- 1. READ: Fetch all users ---
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLoading(false);
      setUsers(response.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- 2. CREATE: Add a new user ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/admin/create-user', newUser, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsPanelOpen(false);
      setNewUser({ username: '', password: '', role: 'OPERATOR' });
      fetchUsers(); 
    } catch (err) {
      setFormError(err.response?.data || "An error occurred while creating the user.");
    }
  };

  // --- 3. DELETE: Remove a user ---
  const handleDeleteUser = async (id) => {
    // Find the user object we are trying to delete
    const targetUser = users.find(u => u.id === id);

    if (!window.confirm(`Are you sure you want to completely delete ${targetUser.username}?`)) {
      return;
    }

    setActionError('');
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/admin/delete-user/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // SELF-DELETE CHECK: Did they just delete their own account?
      if (targetUser.username === user.sub) {
        alert("You have deleted your own account. You will now be logged out.");
        logout(); // Kick them out to the login screen!
      } else {
        fetchUsers(); // Just refresh the table if it was someone else
      }

    } catch (err) {
      setActionError(err.response?.data || "An error occurred while deleting the user.");
    }
  };

  // --- 4. UPDATE: Save the new username ---
  const handleUpdateUsername = async (id) => {
    if (!editUsername.trim()) {
      setActionError("Username cannot be empty.");
      return;
    }

    // Find the user object we are trying to update
    const targetUser = users.find(u => u.id === id);

    setActionError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/admin/update-user/${id}`, 
        { username: editUsername },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setEditingUserId(null);
      setEditUsername('');

      // SELF-UPDATE CHECK: Did they just change their own username?
      if (targetUser.username === user.sub) {
        alert("You changed your own username! Your current security token is no longer valid. Please log in again with your new credentials.");
        logout(); // Kick them out to get a fresh token!
      } else {
        fetchUsers(); // Just refresh the table if it was someone else
      }

    } catch (err) {
      setActionError(err.response?.data || "An error occurred while updating the username.");
    }
  };

  // Helper to start editing a row
  const startEditing = (targetUser) => {
    setEditingUserId(targetUser.id);
    setEditUsername(targetUser.username);
    setActionError('');
  };

  return (
    <div className="p-8 relative max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Admin Control Panel</h2>
        <button 
          onClick={() => { setIsPanelOpen(true); setFormError(''); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold shadow transition-colors"
        >
          + Create User
        </button>
      </div>

      {actionError && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded shadow-sm font-semibold">
          {actionError}
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full text-left border-collapse">
          <thead className="bg-gray-800 border-b border-gray-200 text-white">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-sm font-semibold uppercase tracking-wider">Username</th>
              <th className="px-6 py-4 text-sm font-semibold uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-sm font-semibold uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${u.username === user.sub ? 'bg-blue-50' : ''}`}>
                <td className="px-6 py-4 text-gray-500 font-mono text-sm">
                  {u.id.substring(0, 8)}... {/* Shorten MongoDB IDs to make table cleaner */}
                </td>
                
                <td className="px-6 py-4 font-medium text-gray-900">
                  {editingUserId === u.id ? (
                    <input 
                      type="text" 
                      value={editUsername} 
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="border border-blue-400 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      {u.username}
                      {/* Highlight the row if it's the currently logged-in user */}
                      {u.username === user.sub && (
                        <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">You</span>
                      )}
                    </div>
                  )}
                </td>
                
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    u.role.includes('ADMIN') ? 'bg-purple-100 text-purple-800' :
                    u.role.includes('MANAGER') ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {u.role.replace('ROLE_', '')}
                  </span>
                </td>
                
                <td className="px-6 py-4 text-right space-x-2">
                  {editingUserId === u.id ? (
                    <>
                      <button onClick={() => handleUpdateUsername(u.id)} className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-sm font-semibold transition">Save</button>
                      <button onClick={() => {
                        setEditingUserId(null);
                        setActionError('');}} className="text-gray-600 bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded text-sm font-semibold transition">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEditing(u)} className="text-white bg-yellow-500 hover:bg-yellow-600 px-3 py-1 rounded text-sm font-semibold transition shadow-sm">Edit</button>
                      <button onClick={() => handleDeleteUser(u.id)} className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm font-semibold transition shadow-sm">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            
            {loading === false ? users.length === 0 && (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-gray-500 font-semibold text-lg">
                  No users are there...
                </td>
              </tr>
            ) : <td colSpan="4" className="px-6 py-8 text-center text-gray-500 font-semibold text-lg">
                  Loading...
                </td>}
          </tbody>
        </table>
      </div>

      {/* CREATE USER PANEL */}
      {isPanelOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50 backdrop-blur-sm">
          <div className="bg-white w-96 p-8 rounded-xl shadow-2xl">
            <h3 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Create New User</h3>
            
            {formError && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded mb-6 text-sm font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Username</label>
                <input 
                  type="text" required
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="e.g. operator_john"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                <input 
                  type="password" required
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Role</label>
                <select 
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                >
                  <option value="OPERATOR">Operator</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => { setIsPanelOpen(false); setFormError(''); }} className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-lg font-bold hover:bg-gray-300 transition">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition shadow-md">Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminHome;