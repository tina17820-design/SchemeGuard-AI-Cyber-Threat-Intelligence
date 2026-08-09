import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Analytics = ({ toggleTheme, theme }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/detection/analytics');
      setStats(data.data);
    } catch (err) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const pieData = stats ? [
    { name: 'FAKE', value: stats.fakeCount, color: '#ef4444' },
    { name: 'SUSPICIOUS', value: stats.suspiciousCount, color: '#f59e0b' },
    { name: 'GENUINE', value: stats.genuineCount, color: '#10b981' }
  ].filter(d => d.value > 0) : [];

  const barData = stats ? [
    { name: 'URL', count: stats.typeCounts.url },
    { name: 'Message', count: stats.typeCounts.message },
    { name: 'Job', count: stats.typeCounts.job },
    { name: 'Scheme', count: stats.typeCounts.scheme }
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0f19] transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wider">System Analytics</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Detailed breakdown of your detection history</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-indigo-500" size={32} />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Stat Cards */}
                  <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6">
                    <div className="text-3xl font-black text-indigo-600">{stats.total}</div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">Total Scans</div>
                  </div>
                  <div className="bg-white dark:bg-[#111827] border border-red-500/30 p-6">
                    <div className="text-3xl font-black text-red-500">{stats.fakeCount}</div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">Threats Found</div>
                  </div>
                  <div className="bg-white dark:bg-[#111827] border border-amber-500/30 p-6">
                    <div className="text-3xl font-black text-amber-500">{stats.suspiciousCount}</div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">Suspicious</div>
                  </div>
                  <div className="bg-white dark:bg-[#111827] border border-emerald-500/30 p-6">
                    <div className="text-3xl font-black text-emerald-500">{stats.genuineCount}</div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-2">Genuine</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6">Threat Distribution</h3>
                    <div className="h-64">
                      {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: 0 }} />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : <div className="h-full flex items-center justify-center text-gray-500 font-bold uppercase tracking-widest">No Data</div>}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6">Scans By Category</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData}>
                          <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: 0 }} />
                          <Bar dataKey="count" fill="#4f46e5" radius={0} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
export default Analytics;
