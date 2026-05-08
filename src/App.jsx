import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import useStore from './store/useStore';
import Navbar from './components/Navbar';
import Chatbot from './chatbot/Chatbot';
import Dashboard from './pages/Dashboard';
import ISSTracker from './pages/ISSTracker';
import NewsDashboard from './pages/NewsDashboard';
import ChartsPage from './pages/ChartsPage';

export default function App() {
  const initTheme = useStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Main Content */}
      <main className="pt-20 pb-8 px-4 lg:px-8 max-w-[1400px] mx-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tracker" element={<ISSTracker />} />
          <Route path="/news" element={<NewsDashboard />} />
          <Route path="/charts" element={<ChartsPage />} />
        </Routes>
      </main>

      {/* Floating Chatbot */}
      <Chatbot />
    </div>
  );
}
