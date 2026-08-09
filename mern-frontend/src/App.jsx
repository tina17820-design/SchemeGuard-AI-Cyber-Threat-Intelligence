import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DetectUrl from './pages/DetectUrl';
import DetectMessage from './pages/DetectMessage';
import DetectJob from './pages/DetectJob';
import DetectScheme from './pages/DetectScheme';
import Analytics from './pages/Analytics';
import Feed from './pages/Feed';
import About from './pages/About';
import Admin from './pages/Admin';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Routes>
          <Route path="/login" element={<Login toggleTheme={toggleTheme} theme={theme} />} />
          <Route path="/register" element={<Register toggleTheme={toggleTheme} theme={theme} />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/detect/url" element={<DetectUrl toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/detect/message" element={<DetectMessage toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/detect/job" element={<DetectJob toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/detect/scheme" element={<DetectScheme toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/analytics" element={<Analytics toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/feed" element={<Feed toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/about" element={<About toggleTheme={toggleTheme} theme={theme} />} />
            <Route path="/admin" element={<ProtectedRoute adminOnly={true} />}>
              <Route index element={<Admin toggleTheme={toggleTheme} theme={theme} />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
