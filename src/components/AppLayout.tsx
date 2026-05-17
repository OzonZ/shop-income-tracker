import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { navigateWithTransition } from '../lib/viewTransition';

export type AppPage = 'home' | 'pos' | 'analytics' | 'settings' | 'costs';

interface AppLayoutProps {
  page: AppPage;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}

const navItems: {
  path: string;
  page: AppPage;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  { path: '/', page: 'home', label: 'หน้าหลัก', shortLabel: 'หลัก', description: 'ยอดขายวันนี้' },
  { path: '/pos', page: 'pos', label: 'บันทึกขาย', shortLabel: 'ขาย', description: 'กดบันทึกรายการ' },
  { path: '/analytics', page: 'analytics', label: 'สรุปยอด', shortLabel: 'สรุป', description: 'ดูรายงาน' },
  { path: '/costs', page: 'costs', label: 'ต้นทุน', shortLabel: 'ต้นทุน', description: 'รายจ่าย & สูตร' },
  { path: '/settings', page: 'settings', label: 'ตั้งค่า', shortLabel: 'ตั้งค่า', description: 'สินค้าในร้าน' },
];

function NavButton({
  item,
  active,
  onClick,
  variant,
}: {
  item: (typeof navItems)[0];
  active: boolean;
  onClick: () => void;
  variant: 'sidebar' | 'bottom';
}) {
  const isPos = item.page === 'pos';

  if (variant === 'bottom') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] rounded-xl transition-all ${
          active
            ? `nav-active-${item.page}`
            : 'text-neutral-500 hover:text-neutral-800'
        } ${isPos && !active ? 'text-emerald-700 font-semibold' : ''}`}
      >
        <span className={`text-xs font-bold ${active ? '' : isPos ? 'text-emerald-700' : ''}`}>
          {item.shortLabel}
        </span>
      </button>
    );
  }

  return (
    <div
      className={`sidebar-nav-slot ${active ? `sidebar-nav-slot--active sidebar-nav-slot--${item.page}` : ''}`}
    >
      <button
        type="button"
        onClick={onClick}
        className={`sidebar-nav-btn w-full text-left transition-colors ${
          active ? 'sidebar-nav-btn--active' : 'text-neutral-700 hover:bg-white/80'
        }`}
      >
        <span className="block font-bold text-base leading-snug">{item.label}</span>
        <span
          className={`block text-xs mt-0.5 leading-snug ${
            active ? 'opacity-80' : 'text-neutral-500'
          }`}
        >
          {item.description}
        </span>
      </button>
    </div>
  );
}

export default function AppLayout({ page, title, subtitle, children, wide }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div
      className={`app-shell min-h-screen page-bg-${page} page-shell-${page} flex flex-col lg:flex-row`}
      data-page={page}
    >
      {/* Desktop sidebar */}
      <aside className="sidebar-shell hidden lg:flex lg:flex-col lg:w-60 xl:w-64 shrink-0 py-6 pl-5 pr-0 gap-6">
        <div className="px-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">ร้านของคุณ</p>
          <p className="font-bold text-lg text-neutral-900 mt-1">บันทึกรายรับ</p>
        </div>

        <nav className="sidebar-nav flex flex-col flex-1 min-h-0">
          {navItems.map((item) => (
            <NavButton
              key={item.path}
              item={item}
              active={isActive(item.path)}
              onClick={() => navigateWithTransition(navigate, item.path)}
              variant="sidebar"
            />
          ))}
        </nav>
      </aside>

      <button
        type="button"
        onClick={handleLogout}
        className="sidebar-logout-fixed"
        aria-label="ออกจากระบบ"
      >
        ออกจากระบบ
      </button>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 lg:py-5 lg:pr-5 lg:pl-0">
        <header className={`page-header-${page} shrink-0 lg:hidden`}>
          <div className="px-4 sm:px-6 py-5 sm:py-6">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              {navItems.find((n) => n.page === page)?.label}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-sm sm:text-base mt-1 opacity-90 max-w-xl">{subtitle}</p>
            )}
          </div>
        </header>

        <div
          className={`content-frame content-frame-${page} vt-main-panel flex-1 flex flex-col mx-4 sm:mx-6 mb-28 lg:mx-0 lg:mb-5 min-h-0 ${wide ? 'lg:max-w-none' : ''}`}
        >
          <div className="content-frame-inner flex-1 flex flex-col overflow-auto">
            <header className="hidden lg:block shrink-0 px-6 sm:px-8 pt-6 sm:pt-8 pb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                {navItems.find((n) => n.page === page)?.label}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">{title}</h1>
              {subtitle && (
                <p className="text-sm sm:text-base mt-1 text-neutral-600 max-w-xl">{subtitle}</p>
              )}
            </header>
            <main className={`flex-1 px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 w-full ${wide ? 'max-w-7xl' : 'max-w-5xl'}`}>
              {children}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-neutral-200 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex max-w-lg mx-auto">
          {navItems.map((item) => (
            <NavButton
              key={item.path}
              item={item}
              active={isActive(item.path)}
              onClick={() => navigateWithTransition(navigate, item.path)}
              variant="bottom"
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
