import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { fetchNotifications, markNotificationRead } from '../../redux/slices/notificationSlice';
import { Bell, LogOut, User as UserIcon, Check } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    dispatch(fetchNotifications());
    // Auto-fetch notifications every 30 seconds for live updates
    const interval = setInterval(() => {
      dispatch(fetchNotifications());
    }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    const clickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowNotifPanel(false);
      }
    };
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
  };

  const getInitials = (name = '') => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="h-16 border-b border-slate-100 bg-white/70 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search or Title placeholder */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 font-sans tracking-tight">
          Corporate Travel Management
        </h2>
      </div>

      {/* User Info, Notifications */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <div className="relative" ref={panelRef}>
          <button
            onClick={() => setShowNotifPanel(!showNotifPanel)}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-all relative border border-slate-200 bg-white/50 shadow-sm"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Sliding Dropdown Panel */}
          {showNotifPanel && (
            <div className="absolute right-0 mt-2 w-80 bg-white/95 backdrop-blur-md border border-slate-100 rounded-xl shadow-glass overflow-hidden z-40 animate-fade-in">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-brand-50 text-brand-600 px-2 py-0.5 rounded-full font-semibold">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-3.5 transition-colors flex items-start gap-2.5 
                        ${n.read ? 'bg-white hover:bg-slate-50' : 'bg-brand-50/10 hover:bg-brand-50/20'}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs ${n.read ? 'text-slate-600' : 'text-slate-800 font-semibold'}`}>
                          {n.title}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[9px] text-slate-300 block mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      {!n.read && (
                        <button
                          onClick={() => dispatch(markNotificationRead(n.id))}
                          className="p-1 hover:bg-white text-slate-400 hover:text-green-500 rounded-md border border-slate-100 bg-slate-50 shadow-sm transition-colors"
                          title="Mark as Read"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">
                    All caught up! No notifications.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-700 leading-none">{user?.name}</p>
            <span className="text-[10px] text-slate-400 font-semibold uppercase leading-none mt-1 inline-block bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
              {user?.role.replace('_', ' ')}
            </span>
          </div>

          <div className="w-9 h-9 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm shadow-sm border border-brand-600">
            {getInitials(user?.name)}
          </div>

          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent"
            title="Log Out"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
