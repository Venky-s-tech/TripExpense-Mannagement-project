import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllPolicies, fetchCityTiers } from '../../redux/slices/policySlice';
import { 
  FileCheck, 
  MapPin, 
  Search, 
  HelpCircle,
  Building,
  Plane,
  DollarSign
} from 'lucide-react';

import Table from '../../components/common/Table';

const PolicyList = () => {
  const dispatch = useDispatch();
  const { policies, cityTiers, loading } = useSelector((state) => state.policies);

  useEffect(() => {
    dispatch(fetchAllPolicies());
    dispatch(fetchCityTiers());
  }, [dispatch]);

  const getColumns = () => [
    {
      header: 'City Name',
      accessor: 'cityName',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-slate-800 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {row.cityName}
        </span>
      )
    },
    {
      header: 'City Tier Classification',
      accessor: 'tier',
      sortable: true,
      render: (row) => (
        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
          row.tier === 'TIER_A' 
            ? 'bg-purple-50 text-purple-600 border-purple-100' 
            : 'bg-brand-50 text-brand-600 border-brand-100'
        }`}>
          {row.tier}
        </span>
      )
    },
    {
      header: 'Allowance Multiplier',
      accessor: 'allowanceMultiplier',
      sortable: true,
      render: (row) => (
        <span className="font-bold text-slate-600">
          {row.allowanceMultiplier}x <span className="text-[10px] text-slate-400 font-normal">base limits</span>
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Page Title */}
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
          Compliance Policies Directory
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review standard corporate allowance tiers, approved flight booking categories, and search location tier multipliers.
        </p>
      </div>

      {/* Guidelines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {policies.map((policy) => (
          <div 
            key={policy.id} 
            className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-slate-100 shadow-glass flex flex-col justify-between hover:shadow-glass-hover transition-shadow duration-200"
          >
            <div>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-brand-50 text-brand-600 rounded border border-brand-100">
                {policy.role.replace('_', ' ')} Guidelines
              </span>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                {policy.description}
              </p>
              
              <div className="space-y-2 mt-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-400 flex items-center gap-1.5"><DollarSign className="w-4 h-4 text-slate-400" /> Daily Food Allowance</span>
                  <span className="font-extrabold text-slate-700">${policy.dailyAllowance.toFixed(2)}/day</span>
                </div>
                <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-400 flex items-center gap-1.5"><Building className="w-4 h-4 text-slate-400" /> Hotel Night Limit</span>
                  <span className="font-extrabold text-slate-700">${policy.hotelLimitPerNight.toFixed(2)}/night</span>
                </div>
                <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-400 flex items-center gap-1.5"><Plane className="w-4 h-4 text-slate-400" /> Authorized Travel Mode</span>
                  <span className="font-extrabold text-brand-600 uppercase tracking-wide">{policy.flightClassAllowed} Class</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* City Tiers lookup table */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider block">
          City Tier Multiplier Lookup
        </h3>
        
        <Table
          columns={getColumns()}
          data={cityTiers}
          searchPlaceholder="Search city name (e.g. New York, London)..."
          searchKeys={['cityName', 'tier']}
          pageSize={5}
        />
      </div>
    </div>
  );
};

export default PolicyList;
export { PolicyList as TravelPoliciesList };
