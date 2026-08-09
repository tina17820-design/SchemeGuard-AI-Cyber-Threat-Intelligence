import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { ShieldAlert, AlertTriangle, ExternalLink, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Feed = ({ toggleTheme, theme }) => {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const { data } = await api.get('/detection/feed');
      setFeed(data.data);
    } catch (err) {
      toast.error('Failed to load global feed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0f19] transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wider">Global Threat Feed</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Live stream of detected scams across the network</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-indigo-500" size={32} />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {feed.map((item) => (
                  <div key={item._id} className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 shadow-sm relative group hover:border-indigo-500/50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 border ${item.result === 'FAKE' ? 'bg-red-500/10 border-red-500/50 text-red-500' : 'bg-amber-500/10 border-amber-500/50 text-amber-500'}`}>
                          {item.result === 'FAKE' ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase tracking-widest text-gray-500">{item.type} Threat</span>
                          <div className="text-xs text-gray-400">Reported by {item.userId?.name || 'Anonymous'}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-black text-gray-900 dark:text-white">{item.score}/100</div>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Risk Score</div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800 p-4 mb-4">
                      <p className="text-sm font-mono text-gray-800 dark:text-gray-300 break-all">{item.input}</p>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{item.summary}</p>
                    
                    <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-4">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{new Date(item.createdAt).toLocaleString()}</span>
                      <button onClick={() => toast.success('Threat details copied')} className="flex items-center space-x-1 text-xs font-bold text-indigo-500 hover:text-indigo-400 uppercase tracking-widest transition-colors cursor-pointer">
                        <span>Details</span>
                        <ExternalLink size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                
                {feed.length === 0 && (
                  <div className="text-center py-20 text-gray-500 uppercase tracking-widest font-bold">No threats detected yet</div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
export default Feed;
