import { LogOut, User, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ theme }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="bg-white dark:bg-[#0b0f19] shadow-md border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-indigo-600 flex items-center justify-center">
          <ShieldCheck className="text-white w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black tracking-widest text-gray-900 dark:text-white uppercase">
          Scheme<span className="text-indigo-500">Guard</span>
        </h1>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <User size={16} />
          </div>
          <span>{user?.name}</span>
        </div>
        
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-bold uppercase text-xs tracking-wider transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
