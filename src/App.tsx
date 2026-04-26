import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BenchmarkPage from './pages/BenchmarkPage';
import CahuillaPage from './pages/CahuillaPage';
import DashboardPage from './pages/DashboardPage';
import AdminListPage from './pages/admin/AdminListPage';
import AdminNewDepositPage from './pages/admin/AdminNewDepositPage';
import AdminEditDepositPage from './pages/admin/AdminEditDepositPage';
import DepositScorecardPage from './pages/admin/DepositScorecardPage';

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
        {tab('/admin', 'Admin')}
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/ch-5-benchmark" element={<BenchmarkPage />} />
        <Route path="/cahuilla" element={<CahuillaPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/admin" element={<AdminListPage />} />
        <Route path="/admin/new" element={<AdminNewDepositPage />} />
        <Route path="/admin/edit/:id" element={<AdminEditDepositPage />} />
        <Route path="/admin/deposit/:id" element={<DepositScorecardPage />} />
      </Routes>
    </div>
  );
}
