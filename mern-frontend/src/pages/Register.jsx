import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import api from '../utils/api';

const Register = ({ toggleTheme, theme }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', formData);
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data));
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0b0f19] p-4 transition-colors">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden rounded-none"
      >
        {/* Top accent bar */}
        <div className="h-1 w-full bg-indigo-500"></div>

        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-indigo-600 flex items-center justify-center rounded-none">
              <UserPlus className="text-white w-8 h-8" />
            </div>
          </div>
          <h2 className="text-3xl font-black text-center text-gray-900 dark:text-white mb-2 uppercase tracking-widest">Register Identity</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-8 text-sm uppercase tracking-wider">Join network to begin scanning</p>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all rounded-none font-mono"
                placeholder="JOHN DOE"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-widest">Email Identity</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all rounded-none font-mono"
                placeholder="USER@DOMAIN.COM"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-widest">Access Code</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all rounded-none font-mono"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 flex justify-center items-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed uppercase tracking-widest rounded-none cursor-pointer mt-4"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Register'}
            </button>
          </form>
          
          <p className="mt-8 text-center text-xs font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400">
            Existing Identity?{' '}
            <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-black hover:underline">
              Authenticate
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
