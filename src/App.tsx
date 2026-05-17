import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics';
import POS from './pages/POS';
import AdminDashboard from './pages/AdminDashboard';
import Costs from './pages/Costs';
import ShopLayout from './layouts/ShopLayout';

function AdminRoutes() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Login />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function ShopRoutes({ user }: { user: User | null }) {
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<ShopLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/pos" element={<POS />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/costs" element={<Costs />} />
      </Route>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppRouter({ user }: { user: User | null }) {
  const location = useLocation();
  const isAdminSession =
    localStorage.getItem('isAdmin') === 'true' && location.pathname.startsWith('/admin');

  if (isAdminSession) {
    return <AdminRoutes />;
  }

  if (localStorage.getItem('isAdmin') === 'true' && !location.pathname.startsWith('/admin')) {
    localStorage.removeItem('isAdmin');
  }

  return <ShopRoutes user={user} />;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-50 to-emerald-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mx-auto mb-4" />
          <p className="text-neutral-700 font-medium">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppRouter user={user} />
    </Router>
  );
}

export default App;
