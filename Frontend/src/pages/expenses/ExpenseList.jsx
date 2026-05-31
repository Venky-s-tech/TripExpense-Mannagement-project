import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  fetchMyClaims, 
  createExpenseClaim, 
  submitExpenseClaim, 
  approveExpenseClaim, 
  rejectExpenseClaim, 
  disburseReimbursement 
} from '../../redux/slices/expenseSlice';
import { fetchMyTrips } from '../../redux/slices/tripSlice';
import { 
  Plus, 
  Eye, 
  FileCheck, 
  XSquare, 
  Send, 
  DollarSign, 
  MessageSquare,
  FileText,
  CreditCard
} from 'lucide-react';

import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import ExpenseClaimForm from './ExpenseClaimForm';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

const ExpenseList = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { claims, loading, actionLoading } = useSelector((state) => state.expenses);
  const { trips } = useSelector((state) => state.trips);

  // Modal Control States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLinesOpen, setIsLinesOpen] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [claimAction, setClaimAction] = useState(''); // 'submit', 'approve', 'reject'
  const [comments, setComments] = useState('');
  
  // Payment States
  const [payMethod, setPayMethod] = useState('BANK_TRANSFER');
  const [txnRef, setTxnRef] = useState('');

  useEffect(() => {
    dispatch(fetchMyClaims());
    dispatch(fetchMyTrips());

    // Auto-open form from approved trip quick link
    if (location.state?.tripId && user?.role === 'EMPLOYEE') {
      setIsFormOpen(true);
      window.history.replaceState({}, document.title); // clear state
    }
  }, [dispatch, user, location]);

  const handleCreateClaim = (values) => {
    const { tripRequestId, ...claimData } = values;
    dispatch(createExpenseClaim({ tripRequestId, claimData }))
      .unwrap()
      .then((data) => {
        toast.success(`Draft Expense Claim created successfully!`);
        setIsFormOpen(false);
        dispatch(fetchMyClaims());
      })
      .catch((err) => {
        toast.error(err || 'Failed to file claim');
      });
  };

  const handleClaimConfirm = () => {
    const actionThunk = claimAction === 'submit' ? submitExpenseClaim : null;
    if (!actionThunk) return;

    dispatch(actionThunk(selectedClaim.id))
      .unwrap()
      .then(() => {
        toast.success(`Expense claim successfully ${claimAction === 'submit' ? 'submitted' : 'processed'}`);
        setIsConfirmOpen(false);
      })
      .catch((err) => {
        toast.error(err || 'Action failed');
      });
  };

  const handleManagerActionSubmit = () => {
    const actionThunk = claimAction === 'approve' ? approveExpenseClaim : rejectExpenseClaim;
    dispatch(actionThunk({ claimId: selectedClaim.id, comments }))
      .unwrap()
      .then(() => {
        toast.success(`Expense claim successfully ${claimAction}d!`);
        setIsCommentOpen(false);
        setComments('');
      })
      .catch((err) => {
        toast.error(err || 'Action failed');
      });
  };

  const handlePayoutSubmit = () => {
    if (!txnRef) {
      toast.warning('Transaction Reference is required');
      return;
    }
    dispatch(disburseReimbursement({ 
      claimId: selectedClaim.id, 
      details: { paymentMethod: payMethod, transactionReference: txnRef } 
    }))
      .unwrap()
      .then(() => {
        toast.success('Disbursement details recorded. Reimbursement paid successfully!');
        setIsPayOpen(false);
        setTxnRef('');
      })
      .catch((err) => {
        toast.error(err || 'Payout failed');
      });
  };

  const getStatusBadge = (status) => {
    const styles = {
      DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
      SUBMITTED: 'bg-amber-50 text-amber-600 border-amber-100',
      APPROVED: 'bg-green-50 text-green-600 border-green-100',
      REJECTED: 'bg-red-50 text-red-600 border-red-100',
      REIMBURSED: 'bg-blue-50 text-blue-600 border-blue-100'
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
        header: 'Claim Title / Purpose Reference',
        accessor: 'title',
        sortable: true,
        render: (row) => (
          <div>
            <p className="font-semibold text-slate-800 text-xs sm:text-sm">{row.title}</p>
            <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{row.tripRequest?.purpose || 'General Travel reimbursement'}</p>
          </div>
        )
      },
      {
        header: 'Amount Claimed',
        accessor: 'totalAmount',
        sortable: true,
        render: (row) => (
          <span className="font-extrabold text-slate-700 text-xs sm:text-sm">
            ${parseFloat(row.totalAmount || 0).toFixed(2)} <span className="text-[10px] text-slate-400 font-semibold">{row.currency}</span>
          </span>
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
          header: 'Traveler',
          accessor: 'employee.name',
          sortable: true,
          render: (row) => <span className="font-semibold text-slate-700 text-xs">{row.employee?.name}</span>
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
                onClick={() => {
                  setSelectedClaim(row);
                  setIsLinesOpen(true);
                }}
                icon={Eye}
                title="View Receipt Lines"
              />
              {row.status === 'SUBMITTED' && (
                <>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => {
                      setSelectedClaim(row);
                      setClaimAction('approve');
                      setIsCommentOpen(true);
                    }}
                    icon={FileCheck}
                    title="Approve Claim"
                  />
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setSelectedClaim(row);
                      setClaimAction('reject');
                      setIsCommentOpen(true);
                    }}
                    icon={XSquare}
                    title="Reject Claim"
                  />
                </>
              )}
            </div>
          )
        }
      ];
    }

    if (user?.role === 'FINANCE_EXECUTIVE') {
      return [
        {
          header: 'Traveler',
          accessor: 'employee.name',
          sortable: true,
          render: (row) => <span className="font-semibold text-slate-700 text-xs">{row.employee?.name}</span>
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
                onClick={() => {
                  setSelectedClaim(row);
                  setIsLinesOpen(true);
                }}
                icon={Eye}
              />
              {row.status === 'APPROVED' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedClaim(row);
                    setIsPayOpen(true);
                  }}
                  icon={DollarSign}
                  className="bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
                  title="Disburse Payout"
                >
                  Pay Claims
                </Button>
              )}
            </div>
          )
        }
      ];
    }

    // Default Employee view
    return [
      ...base,
      {
        header: 'Filed On',
        accessor: 'createdAt',
        sortable: true,
        render: (row) => <span className="text-xs text-slate-400">{new Date(row.createdAt).toLocaleDateString()}</span>
      },
      {
        header: 'Actions',
        accessor: 'id',
        render: (row) => (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedClaim(row);
                setIsLinesOpen(true);
              }}
              icon={Eye}
              title="View Claim Items"
            />
            {row.status === 'DRAFT' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedClaim(row);
                  setClaimAction('submit');
                  setIsConfirmOpen(true);
                }}
                icon={Send}
                title="Submit Claim"
              />
            )}
          </div>
        )
      }
    ];
  };

  const listData = user?.role === 'APPROVING_MANAGER' 
    ? claims.filter(c => c.status === 'SUBMITTED') 
    : user?.role === 'FINANCE_EXECUTIVE' 
      ? claims.filter(c => c.status === 'APPROVED' || c.status === 'REIMBURSED')
      : claims;

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Header controls */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            {user?.role === 'FINANCE_EXECUTIVE' ? 'Expense Reimbursements' : 'Expense Claims'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role === 'FINANCE_EXECUTIVE' 
              ? 'Disburse bank payouts for approved employee travel expenses and record transaction hashes.'
              : 'Add expense lines, upload receipts, and monitor approval status of travel expense claims.'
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
            File Expense Claim
          </Button>
        )}
      </div>

      {/* Main Claims Table */}
      <Table
        columns={getColumns()}
        data={listData}
        searchPlaceholder="Search expense claims..."
        searchKeys={['title', 'tripRequest.purpose', 'employee.name']}
        emptyMessage="No expense claims listed."
        pageSize={5}
      />

      {/* Create Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="File New Expense Reimbursement"
        size="lg"
      >
        <ExpenseClaimForm 
          onSubmit={handleCreateClaim} 
          onCancel={() => setIsFormOpen(false)} 
          trips={trips}
          loading={actionLoading}
        />
      </Modal>

      {/* Detailed Claim Lines Modal */}
      <Modal
        isOpen={isLinesOpen}
        onClose={() => setIsLinesOpen(false)}
        title={selectedClaim ? `Claim Items: ${selectedClaim.title}` : 'Claim Details'}
        size="lg"
      >
        {selectedClaim && (
          <div className="space-y-5 animate-fade-in text-xs sm:text-sm">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Claim Claim</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">${parseFloat(selectedClaim.totalAmount).toFixed(2)} {selectedClaim.currency}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Status</span>
                <div className="mt-1">{getStatusBadge(selectedClaim.status)}</div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Itemized Lines</h4>
              
              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                {selectedClaim.lines && selectedClaim.lines.map((line) => (
                  <div key={line.id} className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start gap-4 hover:border-slate-300 transition-colors">
                    <div className="p-2.5 bg-brand-50 text-brand-500 rounded-lg flex-shrink-0 border border-brand-100">
                      <FileText className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <p className="font-semibold text-slate-800">{line.description}</p>
                        <p className="text-[10px] text-brand-500 font-bold uppercase mt-1">{line.category} • {line.expenseDate}</p>
                      </div>
                      
                      <div className="sm:text-right">
                        <p className="font-extrabold text-slate-800">${parseFloat(line.amount).toFixed(2)}</p>
                        {line.receiptPath && (
                          <a 
                            href="#" 
                            onClick={(e) => { e.preventDefault(); toast.info(`Downloading Mock receipt: ${line.receiptPath}`); }}
                            className="text-[10px] text-brand-500 font-semibold hover:underline block mt-1"
                          >
                            Download Receipt
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedClaim.reimbursements && selectedClaim.reimbursements.length > 0 && (
              <div className="p-4 border border-brand-100 bg-brand-50/10 rounded-xl space-y-2">
                <h4 className="font-bold text-xs text-brand-700 flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> Disbursement Details</h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <p className="text-slate-500">Method: <span className="font-bold text-slate-700">{selectedClaim.reimbursements[0].paymentMethod}</span></p>
                  <p className="text-slate-500">Txn ID: <span className="font-bold text-slate-700">{selectedClaim.reimbursements[0].transactionReference}</span></p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Manager comments modal */}
      <Modal
        isOpen={isCommentOpen}
        onClose={() => setIsCommentOpen(false)}
        title={`Add Comments to ${claimAction} Claim`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-400">Please add brief review comments for compliance purposes.</p>
          <div className="relative">
            <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-slate-400" />
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="e.g. In compliance with hotel and food policy."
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
              variant={claimAction === 'approve' ? 'success' : 'danger'}
              onClick={handleManagerActionSubmit}
              loading={actionLoading}
              className="flex-1"
            >
              Confirm {claimAction === 'approve' ? 'Approval' : 'Rejection'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Employee Submit Confirmation */}
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleClaimConfirm}
        title="Submit Expense Claim"
        message="Are you sure you want to submit this expense claim for manager review? Ensure all attached receipts are correct."
        confirmText="Submit Claim"
        variant="primary"
        loading={actionLoading}
      />

      {/* Finance Disbursement Details Drawer Modal */}
      <Modal
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        title="Disburse Bank Payout"
        size="sm"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <p className="text-xs text-slate-400">Disburse bank payout. Please record the transaction ID or wire number reference.</p>
          
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Disbursement Channel</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-brand-500 transition-colors bg-white text-xs"
            >
              <option value="BANK_TRANSFER">Bank Wire Transfer</option>
              <option value="CORPORATE_CARD">Corporate Card Reimbursement</option>
              <option value="CASH_DISBURSEMENT">Cash Payout</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Transaction Ref / Wire ID</label>
            <input
              type="text"
              value={txnRef}
              onChange={(e) => setTxnRef(e.target.value)}
              placeholder="e.g. FT89781X102Y"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-brand-500 transition-colors text-xs"
              required
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setIsPayOpen(false)}
              className="flex-1"
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="success"
              onClick={handlePayoutSubmit}
              loading={actionLoading}
              className="flex-1"
            >
              Mark Paid
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ExpenseList;
export { ExpenseList as ExpenseClaimsList };
