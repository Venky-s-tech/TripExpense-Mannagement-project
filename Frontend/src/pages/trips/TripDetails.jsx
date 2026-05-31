import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchTripById } from '../../redux/slices/tripSlice';
import { 
  ArrowLeft, 
  MapPin, 
  Plane, 
  Train, 
  Car, 
  Bus,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedTrip, loading } = useSelector((state) => state.trips);

  useEffect(() => {
    dispatch(fetchTripById(id));
  }, [dispatch, id]);

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'FLIGHT': return <Plane className="w-5 h-5" />;
      case 'TRAIN': return <Train className="w-5 h-5" />;
      case 'CAB': return <Car className="w-5 h-5" />;
      case 'BUS': return <Bus className="w-5 h-5" />;
      default: return <Plane className="w-5 h-5" />;
    }
  };

  const getVisaStatus = (status) => {
    switch (status) {
      case 'APPROVED': 
        return <span className="flex items-center gap-1 text-xs font-bold text-green-600"><CheckCircle className="w-4 h-4" /> APPROVED</span>;
      case 'PENDING': 
        return <span className="flex items-center gap-1 text-xs font-bold text-amber-500"><Clock className="w-4 h-4" /> PENDING</span>;
      default: 
        return <span className="flex items-center gap-1 text-xs font-bold text-slate-400"><AlertCircle className="w-4 h-4" /> NOT_APPLIED</span>;
    }
  };

  if (loading || !selectedTrip) {
    return <Loader fullScreen message="Retrieving travel coordinates..." />;
  }

  const totalUSD = (selectedTrip.legs || []).reduce((acc, curr) => acc + parseFloat(curr.usdEquivalent || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Back button */}
      <div>
        <Button
          variant="text"
          onClick={() => navigate('/trips')}
          icon={ArrowLeft}
          className="text-slate-500 hover:text-slate-800"
        >
          Back to Directory
        </Button>
      </div>

      {/* Title block */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-slate-100 shadow-glass flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <span className="text-[10px] bg-brand-50 text-brand-600 font-bold px-2 py-0.5 rounded-full uppercase border border-brand-100">
            Trip Request #{selectedTrip.id}
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 mt-2 tracking-tight">
            {selectedTrip.purpose}
          </h1>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 inline" /> {selectedTrip.destination} • {selectedTrip.startDate} to {selectedTrip.endDate}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400 font-semibold block">Total Estimated Cost</span>
          <span className="text-2xl font-extrabold text-slate-800 block mt-1 tracking-tight">${totalUSD.toFixed(2)}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 inline-block border bg-slate-100 px-2 py-0.5 rounded-full">
            {selectedTrip.status}
          </span>
        </div>
      </div>

      {/* Leg listings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider block">
            Itinerary Bookings
          </h3>

          {selectedTrip.legs && selectedTrip.legs.length > 0 ? (
            selectedTrip.legs.map((leg) => (
              <div 
                key={leg.id} 
                className="bg-white/80 backdrop-blur-md border border-slate-100 p-5 rounded-2xl shadow-glass flex items-start gap-4 hover:shadow-glass-hover transition-all duration-200"
              >
                <div className="p-3 bg-brand-50 text-brand-500 rounded-xl border border-brand-100 flex-shrink-0">
                  {getModeIcon(leg.travelMode)}
                </div>

                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <p className="font-semibold text-slate-800 text-sm">{leg.departureCity} to {leg.arrivalCity}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Carrier: <span className="font-semibold text-slate-600">{leg.carrierDetails || 'Not assigned'}</span> • Ref: <span className="font-semibold text-slate-600">{leg.bookingReference || 'Pending'}</span>
                    </p>
                    <p className="text-[11px] text-brand-500 font-semibold mt-1 uppercase tracking-wide">
                      {leg.travelMode} • {leg.travelDate}
                    </p>
                  </div>
                  
                  <div className="sm:text-right">
                    <p className="text-sm font-extrabold text-slate-800">${leg.estimatedCost.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Original Currency: {leg.originalCurrency}</p>
                    <span className="text-[9px] font-bold mt-1 bg-slate-100 text-slate-500 px-2 py-0.5 rounded border inline-block">
                      {leg.bookingStatus}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white/80 border border-slate-100 p-8 rounded-2xl text-center text-xs text-slate-400 shadow-glass">
              No itinerary legs scheduled for this trip.
            </div>
          )}
        </div>

        {/* Visas, comments details */}
        <div className="space-y-6">
          {/* Visas section */}
          <div className="bg-white/80 backdrop-blur-md border border-slate-100 p-5 rounded-2xl shadow-glass space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
              Visas Compliance
            </h3>
            
            {selectedTrip.visas && selectedTrip.visas.length > 0 ? (
              selectedTrip.visas.map((visa) => (
                <div key={visa.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">{visa.destinationCountry}</span>
                    {getVisaStatus(visa.status)}
                  </div>
                  {visa.notes && <p className="text-[10px] text-slate-400 italic mt-1 leading-relaxed">Notes: {visa.notes}</p>}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No specific visa requirement stamped.</p>
            )}
          </div>

          {/* Comments section */}
          {selectedTrip.comments && (
            <div className="bg-white/80 backdrop-blur-md border border-slate-100 p-5 rounded-2xl shadow-glass space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                Approver Comments
              </h3>
              <div className="p-3.5 bg-brand-50/10 border border-brand-100/50 rounded-xl">
                <p className="text-xs italic text-slate-600 leading-relaxed">
                  "{selectedTrip.comments}"
                </p>
                {selectedTrip.approvingManager && (
                  <span className="text-[10px] font-bold text-slate-400 block mt-2 text-right">
                    — {selectedTrip.approvingManager.name}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
