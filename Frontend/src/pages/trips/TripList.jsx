import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  fetchMyTrips, 
  fetchPendingApprovals, 
  createTripRequest, 
  submitTripRequest, 
  approveTripRequest, 
  rejectTripRequest, 
  cancelTripRequest 
} from '../../redux/slices/tripSlice';
import { 
  Plus, 
  Eye, 
  FileCheck, 
  XSquare, 
  Send, 
  MessageSquare,
  DollarSign,
  Receipt
} from 'lucide-react';

import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import TripForm from './TripForm';
import Button from '../../components/common/Button';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

const TripList = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { trips, pendingApprovals, loading, actionLoading } = useSelector((state) => state.trips);

  // Modal control states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [managerAction, setManagerAction] = useState(''); // 'approve' or 'reject'
  const [managerComments, setManagerComments] = useState('');
  const [employeeAction, setEmployeeAction] = useState(''); // 'submit' or 'cancel'

  useEffect(() => {
    dispatch(fetchMyTrips());
    if (user?.role === 'APPROVING_MANAGER') {
      dispatch(fetchPendingApprovals());
    }
    // Auto-open form from dashboard quick link
    if (location.state?.openForm && user?.role === 'EMPLOYEE') {
      setIsFormOpen(true);
      window.history.replaceState({}, document.title); // clear state
    }
  }, [dispatch, user, location]);

  // Form submission handler
  const handleCreateTrip = (values) => {
    dispatch(createTripRequest(values))
      .unwrap()
      .then((data) => {
        toast.success(`Draft Trip to ${data.destination} created successfully!`);
        setIsFormOpen(false);
        dispatch(fetchMyTrips());
      })
      .catch((err) => {
        toast.error(err || 'Failed to create trip');
      });
  };

  // Manager Approve/Reject Handler
  const handleManagerSubmit = () => {
    const actionThunk = managerAction === 'approve' ? approveTripRequest : rejectTripRequest;
    dispatch(actionThunk({ id: selectedTripId, comments: managerComments }))
      .unwrap()
      .then(() => {
        toast.success(`Trip request successfully ${managerAction}d!`);
        setIsCommentOpen(false);
        setManagerComments('');
      })
      .catch((err) => {
        toast.error(err || 'Operation failed');
      });
  };

  // Employee Submit/Cancel confirmation handler
  const handleEmployeeConfirm = () => {
    const actionThunk = employeeAction === 'submit' ? submitTripRequest : cancelTripRequest;
    dispatch(actionThunk(selectedTripId))
      .unwrap()
      .then(() => {
        toast.success(`Trip successfully ${employeeAction === 'submit' ? 'submitted for manager approval' : 'cancelled'}`);
        setIsConfirmOpen(false);
      })
      .catch((err) => {
        toast.error(err || 'Operation failed');
      });
  };

  const getStatusBadge = (status) => {
    const styles = {
      DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
      SUBMITTED: 'bg-amber-50 text-amber-600 border-amber-100',
      APPROVED: 'bg-green-50 text-green-600 border-green-100',
      REJECTED: 'bg-red-50 text-red-600 border-red-100',
      COMPLETED: 'bg-blue-50 text-blue-600 border-blue-100',
      CANCELLED: 'bg-slate-100 text-slate-400 border-slate-200 line-through'
    };
    return (
      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${styles[status] || styles.DRAFT}`}>
        {status}
      </span>
    );
  };

  const getColumns = () => {
    const base = [
      {
        header: 'Purpose / Destination',
        accessor: 'purpose',
        sortable: true,
        render: (row) => (
          <div>
            <p className="font-semibold text-slate-800 text-xs sm:text-sm group-hover:text-brand-600 transition-colors">{row.purpose}</p>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">{row.destination}</p>
          </div>
        )
      },
      {
        header: 'Dates',
        accessor: 'startDate',
        sortable: true,
        render: (row) => (
          <div className="text-xs">
            <p className="font-semibold text-slate-700">{row.startDate}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">to {row.endDate}</p>
          </div>
        )
      },
      {
        header: 'Status',
        accessor: 'status',
        sortable: true,
        render: (row) => getStatusBadge(row.status)
      }
    ];

    if (user?.role === 'APPROVING_MANAGER') {
      return [
        {
          header: 'Employee',
          accessor: 'employee.name',
          sortable: true,
          render: (row) => (
            <div>
              <p className="font-semibold text-slate-800 text-xs">{row.employee?.name}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">@{row.employee?.username}</p>
            </div>
          )
        },
        ...base,
        {
          header: 'Actions',
          accessor: 'id',
          render: (row) => (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/trips/${row.id}`)}
                icon={Eye}
                title="View Legs & Visas"
              />
              <Button
                variant="success"
                size="sm"
                onClick={() => {
                  setSelectedTripId(row.id);
                  setManagerAction('approve');
                  setIsCommentOpen(true);
                }}
                icon={FileCheck}
                title="Approve Trip"
              />
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setSelectedTripId(row.id);
                  setManagerAction('reject');
                  setIsCommentOpen(true);
                }}
                icon={XSquare}
                title="Reject Trip"
              />
            </div>
          )
        }
      ];
    }

    // Default Employee view
    return [
      ...base,
      {
        header: 'Est. USD',
        accessor: 'id',
        render: (row) => (
          <span className="font-semibold text-slate-700 text-xs">
            ${(row.legs || []).reduce((acc, curr) => acc + parseFloat(curr.usdEquivalent || 0), 0).toFixed(2)}
          </span>
        )
      },
      {
        header: 'Actions',
        accessor: 'id',
        render: (row) => (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/trips/${row.id}`)}
              icon={Eye}
              title="View Trip Details"
            />
            {row.status === 'DRAFT' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedTripId(row.id);
                    setEmployeeAction('submit');
                    setIsConfirmOpen(true);
                  }}
                  icon={Send}
                  title="Submit for Approval"
                />
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setSelectedTripId(row.id);
                    setEmployeeAction('cancel');
                    setIsConfirmOpen(true);
                  }}
                  icon={XSquare}
                  title="Cancel Trip"
                />
              </>
            )}
            {row.status === 'APPROVED' && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/advances', { state: { tripId: row.id } })}
                  icon={DollarSign}
                  className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
                  title="Request Cash Advance"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/expenses', { state: { tripId: row.id } })}
                  icon={Receipt}
                  className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200"
                  title="File Expense Claims"
                />
              </>
            )}
          </div>
        )
      }
    ];
  };

  const listData = user?.role === 'APPROVING_MANAGER' ? pendingApprovals : trips;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header controls */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            {user?.role === 'APPROVING_MANAGER' ? 'Approvals Board' : 'Travel Requests'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role === 'APPROVING_MANAGER' 
              ? 'Review pending coordinate requests, itinerary legs, and visa details submitted by travelers.'
              : 'Draft, submit, and track approval states of your official corporate trips.'
            }
          </p>
        </div>

        {user?.role === 'EMPLOYEE' && (
          <Button
            variant="primary"
            onClick={() => setIsFormOpen(true)}
            icon={Plus}
            className="bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
          >
            Create Trip Request
          </Button>
        )}
      </div>

      {/* Main Table Grid */}
      <Table
        columns={getColumns()}
        data={listData}
        searchPlaceholder={user?.role === 'APPROVING_MANAGER' ? 'Search employees or destinations...' : 'Search trip purposes...'}
        searchKeys={user?.role === 'APPROVING_MANAGER' ? ['employee.name', 'destination', 'purpose'] : ['purpose', 'destination']}
        emptyMessage={user?.role === 'APPROVING_MANAGER' ? 'All caught up! No pending approvals.' : 'No travel requests found. Build one now!'}
        pageSize={5}
      />

      {/* Create Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="File New Travel Request"
        size="lg"
      >
        <TripForm 
          onSubmit={handleCreateTrip} 
          onCancel={() => setIsFormOpen(false)}
          loading={actionLoading}
        />
      </Modal>

      {/* Manager Decision Drawer comments modal */}
      <Modal
        isOpen={isCommentOpen}
        onClose={() => setIsCommentOpen(false)}
        title={`Add Comments to ${managerAction} Request`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Please add brief comments or specific compliance notes. This will be visible to the traveler in their notifications.
          </p>
          <div className="relative">
            <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-slate-400" />
            <textarea
              rows={3}
              value={managerComments}
              onChange={(e) => setManagerComments(e.target.value)}
              placeholder="e.g. Budget approved. Ensure flight is economy class."
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none text-xs focus:border-brand-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => setIsCommentOpen(false)}
              className="flex-1"
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant={managerAction === 'approve' ? 'success' : 'danger'}
              onClick={handleManagerSubmit}
              loading={actionLoading}
              className="flex-1"
            >
              Confirm {managerAction === 'approve' ? 'Approval' : 'Rejection'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Employee Submit/Cancel Confirmation */}
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleEmployeeConfirm}
        title={employeeAction === 'submit' ? 'Submit Travel Request' : 'Cancel Draft Request'}
        message={employeeAction === 'submit' 
          ? 'Are you ready to submit this trip request for manager approval? Once submitted, it cannot be modified.' 
          : 'Are you sure you want to cancel this draft request? This will archive the record permanently.'
        }
        confirmText={employeeAction === 'submit' ? 'Submit Request' : 'Cancel Request'}
        variant={employeeAction === 'submit' ? 'primary' : 'danger'}
        loading={actionLoading}
      />
    </div>
  );
};

export default TripList;
