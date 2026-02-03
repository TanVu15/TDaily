import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, CheckSquare, DollarSign, Settings as SettingsIcon } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { BackgroundLayer } from './components/BackgroundLayer';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Expenses } from './pages/Expenses';
import { Settings } from './pages/Settings';
import { Toaster } from 'sonner';
import '@/App.css';

const Navigation = () => {
  const { theme } = useTheme();
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/expenses', icon: DollarSign, label: 'Expenses' },
    { path: '/settings', icon: SettingsIcon, label: 'Settings' }
  ];

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-40">
      <motion.div
        className="backdrop-blur-xl bg-black/40 border border-white/10 rounded-full px-2 py-2 shadow-2xl"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <motion.div
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    boxShadow: isActive ? `0 0 20px ${theme.primary}40` : 'none'
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.div>
    </nav>
  );
};

const AppContent = () => {
  return (
    <div className="min-h-screen relative">
      <BackgroundLayer />
      <Navigation />
      
      <div className="pt-24">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'white',
            borderRadius: '12px'
          }
        }}
      />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;