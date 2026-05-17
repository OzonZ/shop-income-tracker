import { useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

interface NavbarProps {
  onLogout?: () => void;
}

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
    <nav className="bg-black text-white border-b-4 border-black sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            className="font-bold text-xl sm:text-2xl hover:text-gray-300 transition-all"
          >
            💰 Shop Income
          </button>

          {/* Nav Links */}
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-end">
            <button
              onClick={() => navigate('/')}
              className={`font-semibold py-2 px-3 sm:px-4 rounded-lg transition-all text-sm sm:text-base ${
                isActive('/') ? 'bg-white text-black' : 'hover:bg-gray-800'
              }`}
            >
              Dashboard
            </button>

            <button
              onClick={() => navigate('/pos')}
              className={`font-semibold py-2 px-3 sm:px-4 rounded-lg transition-all text-sm sm:text-base ${
                isActive('/pos') ? 'bg-white text-black' : 'hover:bg-gray-800'
              }`}
            >
              POS
            </button>

            <button
              onClick={() => navigate('/analytics')}
              className={`font-semibold py-2 px-3 sm:px-4 rounded-lg transition-all text-sm sm:text-base ${
                isActive('/analytics') ? 'bg-white text-black' : 'hover:bg-gray-800'
              }`}
            >
              Analytics
            </button>

            <button
              onClick={() => navigate('/settings')}
              className={`font-semibold py-2 px-3 sm:px-4 rounded-lg transition-all text-sm sm:text-base ${
                isActive('/settings') ? 'bg-white text-black' : 'hover:bg-gray-800'
              }`}
            >
              Settings
            </button>

            <button
              onClick={handleLogout}
              className="font-semibold py-2 px-3 sm:px-4 rounded-lg bg-red-600 hover:bg-red-700 transition-all text-sm sm:text-base"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
