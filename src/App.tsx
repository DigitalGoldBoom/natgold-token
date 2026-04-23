import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BenchmarkPage from './pages/BenchmarkPage';
import CahuillaPage from './pages/CahuillaPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  const location = useLocation();
  const tab = (to: string, label: string) => {
    const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
    return (
      <Link
        to={to}
        className={`px-3 py-1 border border-dgb-rule mr-1 ${active ? 'bg-dgb-ink text-white' : 'bg-white text-dgb-ink'}`}
        style={{ fontSize: 11 }}
      >
        {label}
      </Link>
    );
  };

  return (
    <div>
      <nav className="border-b border-dgb-rule px-6 py-2 bg-white sticky top-0 z-10 flex items-center">
        <span className="font-semibold mr-4" style={{ fontSize: 12 }}>
          DGB Scorecard Engine
        </span>
        {tab('/ch-5-benchmark', 'Ch 5 Benchmark (1M oz)')}
        {tab('/cahuilla', 'Cahuilla')}
        {tab('/dashboard', 'Platform Dashboard')}
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/ch-5-benchmark" replace />} />
        <Route path="/ch-5-benchmark" element={<BenchmarkPage />} />
        <Route path="/cahuilla" element={<CahuillaPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </div>
  );
}
