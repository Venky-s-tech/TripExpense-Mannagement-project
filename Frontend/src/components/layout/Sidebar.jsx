import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  Map, 
  Receipt, 
  DollarSign, 
  FileCheck, 
  BarChart3, 
  Menu, 
  X,
  Settings,
  Compass,
  FileSpreadsheet
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Define sidebar links based on dynamic roles
  const getNavLinks = (role) => {
    const base = [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard }
    ];

    if (role === 'EMPLOYEE') {
      return [
        ...base,
        { to: '/trips', label: 'My Trips', icon: Map },
        { to: '/expenses', label: 'Expense Claims', icon: Receipt },
        { to: '/advances', label: 'Cash Advances', icon: DollarSign },
        { to: '/policies', label: 'Travel Policies', icon: FileCheck },
        { to: '/analytics', label: 'My Analytics', icon: BarChart3 }
      ];
    }

    if (role === 'APPROVING_MANAGER') {
      return [
        ...base,
        { to: '/trips', label: 'Pending Approvals', icon: Map },
        { to: '/expenses', label: 'Claim Reviews', icon: Receipt },
        { to: '/policies', label: 'Travel Policies', icon: FileCheck }
      ];
    }

    if (role === 'FINANCE_EXECUTIVE') {
      return [
        ...base,
        { to: '/expenses', label: 'Disbursements', icon: Receipt },
        { to: '/advances', label: 'Settlements', icon: DollarSign },
        { to: '/policies', label: 'Policy Rules', icon: FileCheck },
        { to: '/analytics', label: 'Spend Reports', icon: BarChart3 }
      ];
    }

    if (role === 'TRAVEL_ADMIN') {
      return [
        ...base,
        { to: '/policies', label: 'Policy Center', icon: FileCheck },
        { to: '/analytics', label: 'Usage Reports', icon: BarChart3 },
        { to: '/trips', label: 'All Trips Queue', icon: Map }
      ];
    }

    // Fallback standard links
    return [
      ...base,
      { to: '/trips', label: 'Trips Queue', icon: Map },
      { to: '/expenses', label: 'Expenses', icon: Receipt },
      { to: '/policies', label: 'Policies', icon: FileCheck },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 }
    ];
  };

  const navLinks = getNavLinks(user?.role);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 font-sans border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <Compass className="w-6 h-6 text-brand-400 animate-spin" style={{ animationDuration: '20s' }} />
          {!collapsed && (
            <span className="text-base font-bold bg-gradient-to-r from-brand-300 to-white bg-clip-text text-transparent tracking-wide">
              JOURNEYPLUS
            </span>
          )}
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `
              flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium
              ${isActive 
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' 
                : 'hover:bg-slate-800 hover:text-white'
              }
            `}
          >
            <link.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{link.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapsed Toggle Button */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20 hidden md:block">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all text-xs font-semibold"
        >
          {collapsed ? '→' : '← Minimize Menu'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Trigger Bar */}
      <div className="md:hidden flex items-center justify-between bg-slate-900 text-white px-4 h-14 w-full sticky top-0 z-40 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-brand-400" />
          <span className="text-sm font-bold tracking-wider">JOURNEYPLUS</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop static sidebar */}
      <aside className={`hidden md:block h-screen sticky top-0 z-30 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Slide-in Drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full bg-slate-900 z-50 shadow-2xl animate-fade-in">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
