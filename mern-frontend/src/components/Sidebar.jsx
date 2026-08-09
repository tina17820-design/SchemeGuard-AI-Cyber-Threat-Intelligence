import { LayoutDashboard, ShieldAlert, Globe, PieChart, Info, Link as LinkIcon, MessageSquare, Briefcase, FileText } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user'));

  const navGroups = [
    {
      title: "Overview",
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
        { name: 'Global Feed', path: '/feed', icon: <Globe size={18} /> },
        { name: 'Analytics', path: '/analytics', icon: <PieChart size={18} /> },
      ]
    },
    {
      title: "Detection Modules",
      items: [
        { name: 'URL Scanner', path: '/detect/url', icon: <LinkIcon size={18} /> },
        { name: 'Message Analysis', path: '/detect/message', icon: <MessageSquare size={18} /> },
        { name: 'Job Fraud', path: '/detect/job', icon: <Briefcase size={18} /> },
        { name: 'Gov Scheme Check', path: '/detect/scheme', icon: <FileText size={18} /> },
      ]
    },
    {
      title: "System",
      items: [
        { name: 'About Platform', path: '/about', icon: <Info size={18} /> }
      ]
    }
  ];

  if (user?.role === 'admin') {
    navGroups[2].items.push({ name: 'Admin Control', path: '/admin', icon: <ShieldAlert size={18} /> });
  }

  return (
    <aside className="w-72 bg-white dark:bg-[#0b0f19] border-r border-gray-200 dark:border-gray-800 min-h-[calc(100vh-73px)] p-6 hidden md:block">
      <div className="space-y-8">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4">
              {group.title}
            </h3>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 border-l-2 transition-all ${
                      isActive 
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' 
                        : 'border-transparent text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                    }`}
                  >
                    {item.icon}
                    <span className="text-sm tracking-wide">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
