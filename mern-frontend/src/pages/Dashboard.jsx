import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Search, Loader2, Bookmark, ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Dashboard = ({ toggleTheme, theme }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterResult, setFilterResult] = useState('ALL');

  useEffect(() => {
    fetchHistory();
  }, [search, filterType, filterResult]);

  const fetchHistory = async () => {
    try {
      const { data } = await api.get(`/detection/history?search=${search}&type=${filterType}&result=${filterResult}`);
      setHistory(data.data);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = async (id) => {
    try {
      await api.put(`/detection/${id}/bookmark`);
      fetchHistory();
      toast.success('Bookmark updated');
    } catch (err) {
      toast.error('Failed to update bookmark');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0f19] transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wider">Detection History</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Review your past scans and bookmarked threats</p>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search history..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 text-sm flex-1 md:flex-none cursor-pointer"
                >
                  <option value="ALL">All Types</option>
                  <option value="url">URL</option>
                  <option value="message">Message</option>
                  <option value="job">Job</option>
                  <option value="scheme">Scheme</option>
                </select>
                <select
                  value={filterResult}
                  onChange={(e) => setFilterResult(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 text-sm flex-1 md:flex-none cursor-pointer"
                >
                  <option value="ALL">All Results</option>
                  <option value="FAKE">Fake</option>
                  <option value="SUSPICIOUS">Suspicious</option>
                  <option value="GENUINE">Genuine</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-indigo-500" size={32} />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {history.map((item) => (
                  <div key={item._id} className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-indigo-500/30 transition-colors">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className={`p-3 border ${item.result === 'FAKE' ? 'bg-red-500/10 border-red-500/50 text-red-500' : item.result === 'SUSPICIOUS' ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500'}`}>
                        {item.result === 'FAKE' ? <ShieldAlert size={24} /> : item.result === 'SUSPICIOUS' ? <AlertTriangle size={24} /> : <CheckCircle2 size={24} />}
                      </div>
                      <div>
                        <div className="flex items-center space-x-3 mb-1">
                          <span className="text-xs font-black uppercase tracking-widest text-indigo-500">{item.type}</span>
                          <span className="text-xs font-bold text-gray-400">{new Date(item.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-sm font-mono text-gray-800 dark:text-gray-300 truncate max-w-xl">{item.input}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right hidden md:block">
                        <div className="text-xl font-black text-gray-900 dark:text-white">{item.score}/100</div>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Score</div>
                      </div>
                      <button onClick={() => toggleBookmark(item._id)} className={`p-2 border transition-colors cursor-pointer ${item.bookmarked ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-500' : 'border-gray-300 dark:border-gray-700 text-gray-400 hover:text-indigo-400'}`}>
                        <Bookmark size={20} fill={item.bookmarked ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>
                ))}
                
                {history.length === 0 && (
                  <div className="text-center py-20 text-gray-500 uppercase tracking-widest font-bold">No history found</div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
