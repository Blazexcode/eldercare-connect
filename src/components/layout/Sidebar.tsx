import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarDays, ClipboardCheck, MessageSquare, Megaphone, Settings, LogOut, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Residents', path: '/dashboard/residents', icon: Users },
    { name: 'Medicine Checklist', path: '/dashboard/medicines', icon: ClipboardCheck },
    { name: 'Meals Board', path: '/dashboard/meals', icon: CalendarDays },
    { name: 'Care Diary', path: '/dashboard/care-logs', icon: ClipboardCheck },
    { name: 'Notice Board', path: '/dashboard/announcements', icon: Megaphone },
    { name: 'Public Inquiries', path: '/dashboard/messages', icon: MessageSquare },
  ];

  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 text-zinc-400 flex flex-col h-screen shrink-0">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-zinc-800 flex items-center gap-2">
        <Heart className="w-5 h-5 fill-teal-500 text-teal-500" />
        <span className="font-heading text-base font-black tracking-tight text-white">
          ElderCare<span className="text-teal-500">Connect</span>
        </span>
      </div>

      {/* User Info Profile Panel */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-col gap-1">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Logged in as</p>
        <p className="text-sm font-bold text-white truncate">{user?.name || 'Sister Anitha'}</p>
        <span className="inline-flex max-w-fit items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-500/10 text-teal-400 border border-teal-500/20">
          {user?.role || 'staff'}
        </span>
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 py-4 px-3 flex flex-col gap-1 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors focus:outline-none ${
                isActive
                  ? 'bg-teal-600 text-white'
                  : 'hover:bg-zinc-800 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Footer (Logout) */}
      <div className="p-4 border-t border-zinc-800 flex flex-col gap-2">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg hover:bg-rose-950/20 hover:text-rose-400 transition-colors focus:outline-none text-zinc-400"
        >
          <LogOut className="w-4 h-4 text-zinc-500 hover:text-rose-400" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
