import { useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

interface NavbarProps {
  onLogout?: () => void;
}

const navItems = [
  { path: '/', label: 'Dashboard' },
  { path: '/pos', label: 'POS' },
  { path: '/analytics', label: 'Analytics' },
  { path: '/costs', label: 'Costs & Recipe' },
  { path: '/settings', label: 'Settings' },
];

export default function Navbar({ onLogout }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      if (onLogout) onLogout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-black text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 h-14 sm:h-16">
          <button
            onClick={() => navigate('/')}
            className="font-bold text-lg sm:text-xl hover:text-neutral-300 transition-colors shrink-0"
          >
            Shop Income
          </button>

          <div className="flex items-center gap-1 sm:gap-6 overflow-x-auto">
            {navItems.map(({ path, label }) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`whitespace-nowrap py-4 text-sm sm:text-base font-medium border-b-2 transition-colors ${
                  isActive(path)
                    ? 'border-white text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="whitespace-nowrap ml-2 sm:ml-4 text-sm text-neutral-400 hover:text-red-300 font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
