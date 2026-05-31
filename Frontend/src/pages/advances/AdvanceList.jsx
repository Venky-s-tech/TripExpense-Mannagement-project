import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { 
  fetchMyAdvances, 
  createAdvanceRequest, 
  approveAdvanceRequest, 
  disburseAdvanceRequest, 
  settleAdvanceRequest, 
  forfeitAdvanceRequest 
} from '../../redux/slices/advanceSlice';
import { fetchMyTrips } from '../../redux/slices/tripSlice';
import { 
  Plus, 
  FileCheck, 
  XSquare, 
  DollarSign,
  ClipboardCheck,
  Send,
  Eye
} from 'lucide-react';

import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';

const AdvanceSchema = Yup.object().shape({
  tripRequestId: Yup.string().required('Approved trip reference is required'),
  amountRequested: Yup.number()
    .positive('Amount must be positive')
    .max(10000, 'Exceeds standard enterprise cash limit ($10,000)')
    .required('Requested cash amount is required'),
  currency: Yup.string().required('Currency is required'),
  purpose: Yup.string()
    .min(5, 'Purpose must be at least 5 characters')
    .required('Purpose description is required')
});

const SettlementSchema = Yup.object().shape({
  amountSettled: Yup.number()
    .positive('Amount spent must be positive')
    .required('Actual amount spent is required'),
  refundedOrClaimed: Yup.string().required('Action indicator is required'),
  notes: Yup.string().max(250)
});

const AdvanceList = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { advances, loading, actionLoading } = useSelector((state) => state.advances);
  const { trips } = useSelector((state) => state.trips);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [selectedAdvance, setSelectedAdvance] = useState(null);

  useEffect(() => {
    dispatch(fetchMyAdvances());
    dispatch(fetchMyTrips());

    // Auto-open request advance modal
    if (location.state?.tripId && user?.role === 'EMPLOYEE') {
      setIsFormOpen(true);
      window.history.replaceState({}, document.title); // clear state
    }
  }, [dispatch, user, location]);

  const handleCreateAdvance = (values) => {
    const { tripRequestId, ...advanceData } = values;
    dispatch(createAdvanceRequest({ tripRequestId, advanceData }))
      .unwrap()
      .then((data) => {
        toast.success(`Advance cash request filed successfully!`);
        setIsFormOpen(false);
        dispatch(fetchMyAdvances());
      })
      .catch((err) => {
        toast.error(err || 'Failed to request advance');
      });
  };

  const handleSettleAdvanceSubmit = (values) => {
    dispatch(settleAdvanceRequest({ id: selectedAdvance.id, settlementData: values }))
      .unwrap()
      .then(() => {
        toast.success('Advance cash settlement details recorded!');
        setIsSettleOpen(false);
      })
      .catch((err) => {
        toast.error(err || 'Settlement failed');
      });
  };

  const handleManagerApprove = (id) => {
    dispatch(approveAdvanceRequest(id))
      .unwrap()
      .then(() => {
        toast.success('Advance request approved!');
      })
      .catch((err) => {
        toast.error(err || 'Approval failed');
      });
  };

  const handleFinanceDisburse = (id) => {
    dispatch(disburseAdvanceRequest(id))
      .unwrap()
      .then(() => {
        toast.success('Advance cash successfully marked as Disbursed!');
      })
      .catch((err) => {
        toast.error(err || 'Disbursal failed');
      });
  };

  const handleFinanceForfeit = (id) => {
    dispatch(forfeitAdvanceRequest(id))
      .unwrap()
      .then(() => {
        toast.warning('Advance request marked as Forfeited.');
      })
      .catch((err) => {
        toast.error(err || 'Forfeit failed');
      });
  };

  const getStatusBadge = (status) => {
    const styles = {
      SUBMITTED: 'bg-amber-50 text-amber-600 border-amber-100',
      APPROVED: 'bg-green-50 text-green-600 border-green-100',
      DISBURSED: 'bg-blue-50 text-blue-600 border-blue-100',
      SETTLED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      FORFEITED: 'bg-red-50 text-red-600 border-red-100'
    };
    return (
      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${styles[status] || styles.SUBMITTED}`}>
        {status}
      </span>
    );
  };

  const getColumns = () => {
    const base = [
      {
        header: 'Trip Coordinate / Purpose',
        accessor: 'tripRequest.purpose',
        sortable: true,
        render: (row) => (
          <div>
            <p className="font-semibold text-slate-800 text-xs sm:text-sm">{row.tripRequest?.purpose || 'Official Coordinate Trip'}</p>
            <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{row.tripRequest?.destination || 'Overseas Coordinate'}</p>
          </div>
        )
      },
      {
        header: 'Amount Requested',
        accessor: 'amountRequested',
        sortable: true,
        render: (row) => (
          <span className="font-extrabold text-slate-700 text-xs sm:text-sm">
            ${parseFloat(row.amountRequested || 0).toFixed(2)} <span className="text-[10px] text-slate-400 font-semibold">{row.currency}</span>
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
          header: 'Employee',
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
                  setSelectedAdvance(row);
                  setIsDetailsOpen(true);
                }}
                icon={Eye}
              />
              {row.status === 'SUBMITTED' && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleManagerApprove(row.id)}
                  icon={FileCheck}
                  title="Approve Cash"
                />
              )}
            </div>
          )
        }
      ];
    }

    if (user?.role === 'FINANCE_EXECUTIVE') {
      return [
        {
          header: 'Employee',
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
                  setSelectedAdvance(row);
                  setIsDetailsOpen(true);
                }}
                icon={Eye}
              />
              {row.status === 'APPROVED' && (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleFinanceDisburse(row.id)}
                    icon={DollarSign}
                    className="bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
                    title="Disburse Cash"
                  >
                    Disburse
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleFinanceForfeit(row.id)}
                    icon={XSquare}
                    title="Forfeit Advance"
                  />
                </>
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
                setSelectedAdvance(row);
                setIsDetailsOpen(true);
              }}
              icon={Eye}
              title="View Settlements"
            />
            {row.status === 'DISBURSED' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedAdvance(row);
                  setIsSettleOpen(true);
                }}
                icon={ClipboardCheck}
                className="bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
                title="Settle Advance"
              >
                Settle Cash
              </Button>
            )}
          </div>
        )
      }
    ];
  };

  const listData = user?.role === 'APPROVING_MANAGER' 
    ? advances.filter(a => a.status === 'SUBMITTED')
    : user?.role === 'FINANCE_EXECUTIVE'
      ? advances.filter(a => a.status === 'APPROVED' || a.status === 'DISBURSED' || a.status === 'SETTLED')
      : advances;

  const approvedTripsOptions = trips
    .filter(t => t.status === 'APPROVED')
    .map(t => ({ label: `${t.purpose} (${t.destination})`, value: String(t.id) }));

  return (
    <div className="space-y-6 animate-fade-in text-slate-700">
      {/* Header controls */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            {user?.role === 'FINANCE_EXECUTIVE' ? 'Advance Cash Settlements' : 'Cash Advances'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role === 'FINANCE_EXECUTIVE' 
              ? 'Record release approvals for approved advances and verify cash unused settlements.'
              : 'File cash requests, verify disbursement records, and report unused cash settlements.'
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
            Request Cash Advance
          </Button>
        )}
      </div>

      {/* Main Advances Table */}
      <Table
        columns={getColumns()}
        data={listData}
        searchPlaceholder="Search advances..."
        searchKeys={['tripRequest.purpose', 'tripRequest.destination', 'employee.name']}
        emptyMessage="No cash advances filed."
        pageSize={5}
      />

      {/* Request Modal Form */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Request Official Cash Advance"
        size="sm"
      >
        <Formik
          initialValues={{ tripRequestId: '', amountRequested: '', currency: 'USD', purpose: '' }}
          validationSchema={AdvanceSchema}
          onSubmit={handleCreateAdvance}
        >
          {() => (
            <Form className="space-y-4">
              <Select
                label="Select Approved Trip Reference"
                name="tripRequestId"
                options={approvedTripsOptions}
                placeholder="Choose approved trip coordinate"
                required
              />

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <Input
                    label="Requested Amount"
                    name="amountRequested"
                    type="number"
                    placeholder="0.00"
                    required
                  />
                </div>
                <Select
                  label="Currency"
                  name="currency"
                  options={[
                    { label: 'USD ($)', value: 'USD' },
                    { label: 'EUR (€)', value: 'EUR' },
                    { label: 'INR (₹)', value: 'INR' }
                  ]}
                  required
                />
              </div>

              <Input
                label="Purpose Explanation"
                name="purpose"
                type="text"
                placeholder="e.g. Local taxis and daily food allowances"
                required
              />

              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1"
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={actionLoading}
                  className="flex-1 bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
                >
                  File Request
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      {/* Settlement Form Modal */}
      <Modal
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        title="Settle Cash Advance"
        size="sm"
      >
        <Formik
          initialValues={{ amountSettled: '', refundedOrClaimed: 'REFUND_DUE', notes: '' }}
          validationSchema={SettlementSchema}
          onSubmit={handleSettleAdvanceSubmit}
        >
          {() => (
            <Form className="space-y-4">
              <p className="text-xs text-slate-400">Please declare your actual expenditure and select whether corporate refunds are due.</p>
              
              <Input
                label="Actual Amount Spent"
                name="amountSettled"
                type="number"
                placeholder="0.00"
                required
              />

              <Select
                label="Settlement Category"
                name="refundedOrClaimed"
                options={[
                  { label: 'Returning Unused cash (REFUND_DUE)', value: 'REFUND_DUE' },
                  { label: 'Claiming excess spends (CLAIM_DUE)', value: 'CLAIM_DUE' },
                  { label: 'Exactly spent (SETTLED)', value: 'SETTLED' }
                ]}
                required
              />

              <Input
                label="Settlement Notes"
                name="notes"
                type="text"
                placeholder="e.g. Spent $450. Returning $50 unused corporate cash."
              />

              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setIsSettleOpen(false)}
                  className="flex-1"
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={actionLoading}
                  className="flex-1 bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
                >
                  Submit Settlement
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      {/* View Settlement details Modal */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title={selectedAdvance ? `Details: Cash Advance #${selectedAdvance.id}` : 'Advance Details'}
        size="sm"
      >
        {selectedAdvance && (
          <div className="space-y-4 animate-fade-in text-xs sm:text-sm">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Cash Requested</span>
                <p className="text-base font-extrabold text-slate-800 mt-0.5">${parseFloat(selectedAdvance.amountRequested).toFixed(2)} {selectedAdvance.currency}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Status</span>
                <div className="mt-1">{getStatusBadge(selectedAdvance.status)}</div>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Requested Purpose</span>
              <p className="text-slate-700 leading-relaxed font-semibold">"{selectedAdvance.purpose}"</p>
            </div>

            {selectedAdvance.settlements && selectedAdvance.settlements.length > 0 ? (
              <div className="p-4 border border-emerald-100 bg-emerald-50/10 rounded-xl space-y-2">
                <h4 className="font-bold text-xs text-emerald-700 flex items-center gap-1.5"><ClipboardCheck className="w-4 h-4" /> Settlement Log</h4>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <p>Actual Spends: <span className="font-extrabold text-slate-800">${parseFloat(selectedAdvance.settlements[0].amountSettled).toFixed(2)}</span></p>
                  <p>Settlement status: <span className="font-bold text-slate-800 uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-100 border">{selectedAdvance.settlements[0].refundedOrClaimed || selectedAdvance.settlements[0].remainingAmount}</span></p>
                  {selectedAdvance.settlements[0].notes && <p className="italic text-slate-400 mt-1">Notes: "{selectedAdvance.settlements[0].notes}"</p>}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No settlement voucher logged yet.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdvanceList;
export { AdvanceList as CashAdvancesList };
