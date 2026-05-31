import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { 
  fetchMyTrips, 
  fetchPendingApprovals 
} from '../../redux/slices/tripSlice';
import { fetchMyClaims } from '../../redux/slices/expenseSlice';
import { fetchMyAdvances } from '../../redux/slices/advanceSlice';
import { 
  Map, 
  Receipt, 
  DollarSign, 
  FileCheck, 
  ArrowUpRight, 
  Calendar, 
  Activity, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

import Button from '../../components/common/Button';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  // Slices data
  const { trips, pendingApprovals } = useSelector((state) => state.trips);
  const { claims } = useSelector((state) => state.expenses);
  const { advances } = useSelector((state) => state.advances);
  const { monthlyTrendMetrics } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchMyTrips());
    dispatch(fetchMyClaims());
    dispatch(fetchMyAdvances());
    if (user?.role === 'APPROVING_MANAGER') {
      dispatch(fetchPendingApprovals());
    }
  }, [dispatch, user]);

  const stats = [
    { 
      label: 'Trips Registered', 
      value: user?.role === 'APPROVING_MANAGER' ? pendingApprovals.length : trips.length, 
      desc: user?.role === 'APPROVING_MANAGER' ? 'Pending your review' : 'Active and drafted',
      color: 'bg-brand-500/10 text-brand-600 border-brand-100',
      icon: Map 
    },
    { 
      label: 'Claims Submitted', 
      value: claims.filter(c => c.status === 'SUBMITTED').length, 
      desc: `$${claims.reduce((acc, curr) => acc + parseFloat(curr.totalAmount || 0), 0).toFixed(2)} total spend`,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      icon: Receipt 
    },
    { 
      label: 'Advances Disbursed', 
      value: advances.filter(a => a.status === 'DISBURSED').length, 
      desc: `$${advances.reduce((acc, curr) => acc + parseFloat(curr.amountRequested || 0), 0).toFixed(2)} cash advance`,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      icon: DollarSign 
    },
    { 
      label: 'Compliance Policies', 
      value: 3, 
      desc: '100% policy matching',
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      icon: FileCheck 
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Top Banner */}
      <div className="glass p-6 md:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            Hello, {user?.name || 'User'}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome to the Journeys Portal. Here is an overview of corporate travel compliance, claims, and cash details.
          </p>
        </div>
        
        {/* Quick action controls for Employee */}
        {user?.role === 'EMPLOYEE' && (
          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="secondary"
              onClick={() => navigate('/expenses')}
              icon={Receipt}
            >
              Add Expense Line
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/trips', { state: { openForm: true } })}
              icon={Map}
              className="bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
            >
              Request Trip Request
            </Button>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <div 
            key={i} 
            className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-slate-100/80 shadow-glass hover:shadow-glass-hover hover:-translate-y-0.5 transition-all duration-200 flex items-start gap-4 group"
          >
            <div className={`p-3 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-105 duration-200 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-400 block tracking-wide uppercase">{stat.label}</span>
              <span className="text-2xl font-extrabold text-slate-800 block mt-1 tracking-tight">{stat.value}</span>
              <span className="text-[11px] text-slate-400 font-semibold block mt-1">{stat.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main analytical modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenditure trend mini-chart */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl p-5 shadow-glass flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Monthly Spending Performance</h3>
              <p className="text-xs text-slate-400">Total travel & claim expenditures ($)</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-brand-600 font-bold bg-brand-50/50 border border-brand-100 px-2 py-1 rounded-lg">
              <TrendingUp className="w-3.5 h-3.5" /> +15.4% YoY
            </div>
          </div>
          
          <div className="h-44 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrendMetrics}>
                <Tooltip 
                  contentStyle={{ background: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '12px', boxShadow: '0 8px 32px 0 rgba(31,38,135,0.08)' }} 
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="spend" 
                  stroke="#4a7bb5" 
                  strokeWidth={3} 
                  dot={{ r: 4, stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 border-t border-slate-50 pt-3 mt-3">
            <span>Jan 2026</span>
            <span>May 2026</span>
          </div>
        </div>

        {/* Dynamic task actions depending on roles */}
        <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl p-5 shadow-glass flex flex-col">
          <h3 className="font-bold text-sm text-slate-800 mb-4 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-brand-500" /> Organizational Focus Items
          </h3>
          
          <div className="flex-1 space-y-3.5">
            {user?.role === 'APPROVING_MANAGER' && pendingApprovals.length > 0 ? (
              pendingApprovals.map((trip) => (
                <div 
                  key={trip.id} 
                  onClick={() => navigate('/trips')}
                  className="flex items-center justify-between p-3 bg-brand-50/20 hover:bg-brand-50/50 border border-brand-100 rounded-xl cursor-pointer transition-colors duration-150 animate-fade-in group"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-700 block truncate">{trip.purpose}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">By {trip.employee?.name} • {trip.destination}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-brand-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))
            ) : user?.role === 'APPROVING_MANAGER' ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Excellent! You have 0 pending approvals.
              </div>
            ) : null}

            {user?.role === 'EMPLOYEE' && trips.length > 0 ? (
              trips.slice(0, 3).map((trip) => (
                <div 
                  key={trip.id}
                  onClick={() => navigate(`/trips/${trip.id}`)}
                  className="flex items-center justify-between p-3 hover:bg-slate-50 border border-slate-100 rounded-xl cursor-pointer transition-all duration-150 group"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-700 block truncate">{trip.purpose}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400 inline" /> {trip.startDate} to {trip.endDate}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                      trip.status === 'APPROVED' ? 'bg-green-50 text-green-600 border-green-100' :
                      trip.status === 'SUBMITTED' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {trip.status}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))
            ) : user?.role === 'EMPLOYEE' ? (
              <div className="py-12 text-center text-xs text-slate-400">
                You haven't planned any trips yet.{' '}
                <button onClick={() => navigate('/trips')} className="text-brand-500 hover:underline">Create a Request</button>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No active tasks listed for your role: {user?.role}.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
