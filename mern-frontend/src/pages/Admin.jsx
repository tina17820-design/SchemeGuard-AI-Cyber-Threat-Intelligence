import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';
import { ShieldAlert, Users, Trash2, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Admin = ({ toggleTheme, theme }) => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [highRisk, setHighRisk] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, riskRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/high-risk')
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setHighRisk(riskRes.data.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? All their data will be lost.')) return;
    
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
              <p className="text-gray-500 dark:text-gray-400">Manage users and view system-wide alerts</p>
            </div>

            {loading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
              </div>
            ) : (
              <>
                {/* Stats Overview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Users', value: stats?.totalUsers, icon: <Users size={24} className="text-blue-500" /> },
                    { label: 'Total Scans', value: stats?.totalDetections, icon: <ShieldCheck size={24} className="text-indigo-500" /> },
                    { label: 'Fake Detected', value: stats?.totalFake, icon: <ShieldAlert size={24} className="text-red-500" /> },
                    { label: 'Real Detected', value: stats?.totalReal, icon: <ShieldCheck size={24} className="text-emerald-500" /> }
                  ].map((stat, idx) => (
                    <motion.div 
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value || 0}</p>
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        {stat.icon}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Users List */}
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Users size={20} className="text-blue-500" /> User Management
                      </h2>
                    </div>
                    <div className="p-0 overflow-x-auto max-h-[400px] overflow-y-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 sticky top-0">
                          <tr className="text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                            <th className="py-3 px-6 font-medium">Name</th>
                            <th className="py-3 px-6 font-medium">Role</th>
                            <th className="py-3 px-6 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {users.map((u) => (
                            <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                              <td className="py-3 px-6">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-200">{u.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{u.email}</p>
                              </td>
                              <td className="py-3 px-6">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3 px-6 text-right">
                                {u.role !== 'admin' && (
                                  <button 
                                    onClick={() => handleDeleteUser(u._id)}
                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    title="Delete User"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>

                  {/* High Risk Schemes */}
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-red-50 dark:bg-red-900/10">
                      <h2 className="text-xl font-bold text-red-700 dark:text-red-400 flex items-center gap-2">
                        <AlertTriangle size={20} /> High Risk Flags
                      </h2>
                    </div>
                    <div className="p-0 overflow-x-auto max-h-[400px] overflow-y-auto">
                      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                        {highRisk.length > 0 ? highRisk.map((item) => (
                          <li key={item._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate max-w-[70%]">{item.input}</p>
                              <span className="inline-flex px-2 py-1 rounded bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold">
                                {item.score} Score
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                              <span>User: {item.userId?.name || 'Unknown'}</span>
                              <span>{new Date(item.createdAt).toLocaleString()}</span>
                            </div>
                          </li>
                        )) : (
                          <li className="p-8 text-center text-gray-500 dark:text-gray-400">
                            No high risk schemes detected yet
                          </li>
                        )}
                      </ul>
                    </div>
                  </motion.div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Admin;
