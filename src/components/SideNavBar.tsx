import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface SideNavBarProps {
  active: 'dashboard' | 'fitness' | 'career' | 'planner' | 'student' | 'creator' | 'business' | 'finance' | 'resources' | 'ai';
}

export const SideNavBar: React.FC<SideNavBarProps> = ({ active }) => {
  const { state, openAIModal, toggleNotifications, toggleSettings } = useApp();
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: 'home', path: '/dashboard' },
    { id: 'fitness', label: 'Fitness', icon: 'fitness_center', path: '/fitness' },
    { id: 'career', label: 'Career', icon: 'work', path: '/career' },
    { id: 'planner', label: 'Planner', icon: 'calendar_today', path: '/planner' },
    { id: 'student', label: 'Student', icon: 'school', path: '/student' },
    { id: 'creator', label: 'Creator', icon: 'edit_note', path: '/creator-calendar' },
    { id: 'business', label: 'Business', icon: 'business_center', path: '/dashboard' },
    { id: 'finance', label: 'Finance', icon: 'payments', path: '/finance' },
    { id: 'resources', label: 'Resources', icon: 'library_books', path: '/dashboard' },
    { id: 'ai', label: 'AI Assistant', icon: 'smart_toy', path: '#', onClick: () => openAIModal() },
  ];

  return (
    <nav className="bg-surface fixed left-0 top-0 h-full w-[280px] border-r border-outline-variant flex flex-col p-6 gap-stack-md z-50 select-none">
      <div className="mb-stack-lg">
        <Link to="/dashboard" className="font-headline-lg text-headline-lg text-primary block leading-tight">
          LEVELUP
        </Link>
        <p className="font-body-md text-body-md text-on-surface-variant">Premium Growth</p>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-unit pr-1">
        {navItems.map((item) => {
          const isActive = active === item.id;
          if (item.onClick) {
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all text-left w-full cursor-pointer ${
                  isActive
                    ? 'text-primary bg-primary-fixed/20 font-bold translate-x-1'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${isActive ? 'fill-icon' : ''}`}>
                  {item.icon}
                </span>
                <span className="font-label-caps text-label-caps uppercase tracking-widest pt-1">
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'text-primary bg-primary-fixed/20 font-bold translate-x-1'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className={`material-symbols-outlined text-[20px] ${isActive ? 'fill-icon' : ''}`}>
                {item.icon}
              </span>
              <span className="font-label-caps text-label-caps uppercase tracking-widest pt-1">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-unit pt-stack-md border-t border-outline-variant">
        <button
          onClick={toggleNotifications}
          className="flex items-center justify-between px-4 py-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all w-full text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="font-label-caps text-label-caps uppercase tracking-widest pt-1">
              Notifications
            </span>
          </div>
          {unreadCount > 0 && (
            <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        <Link
          to="/creator-brand"
          className="flex items-center gap-4 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">person</span>
          <span className="font-label-caps text-label-caps uppercase tracking-widest pt-1">
            Profile
          </span>
        </Link>

        <button
          onClick={toggleSettings}
          className="flex items-center gap-4 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all w-full text-left cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="font-label-caps text-label-caps uppercase tracking-widest pt-1">
            Settings
          </span>
        </button>
      </div>
    </nav>
  );
};
