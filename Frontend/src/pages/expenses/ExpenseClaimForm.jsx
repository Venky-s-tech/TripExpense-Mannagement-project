import React from 'react';
import { Formik, Form, FieldArray } from 'formik';
import * as Yup from 'yup';
import { Plus, Trash2, Receipt, FileText } from 'lucide-react';

import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';

const ExpenseSchema = Yup.object().shape({
  title: Yup.string()
    .min(5, 'Title must be at least 5 characters')
    .required('Claim title is required'),
  description: Yup.string().max(250),
  currency: Yup.string().required('Currency is required'),
  lines: Yup.array().of(
    Yup.object().shape({
      expenseDate: Yup.date().required('Expense date is required'),
      category: Yup.string().required('Category is required'),
      amount: Yup.number()
        .positive('Amount must be positive')
        .required('Amount is required'),
      description: Yup.string().required('Line description is required'),
      receiptPath: Yup.string().required('Receipt attachment is required')
    })
  )
});

const ExpenseClaimForm = ({ onSubmit, onCancel, trips = [], loading }) => {
  const defaultInitialValues = {
    tripRequestId: '',
    title: '',
    description: '',
    currency: 'USD',
    lines: [
      {
        expenseDate: '',
        category: 'HOTEL',
        amount: '',
        description: '',
        receiptPath: ''
      }
    ]
  };

  const categories = [
    { label: 'Hotel / Lodging', value: 'HOTEL' },
    { label: 'Flight Booking', value: 'FLIGHT' },
    { label: 'Meals & Dining', value: 'MEAL' },
    { label: 'Cab & Transportation', value: 'CAB' },
    { label: 'Misc Expenditures', value: 'MISC' }
  ];

  const currencyOptions = [
    { label: 'USD ($)', value: 'USD' },
    { label: 'EUR (€)', value: 'EUR' },
    { label: 'INR (₹)', value: 'INR' },
    { label: 'GBP (£)', value: 'GBP' }
  ];

  const approvedTripsOptions = trips
    .filter((t) => t.status === 'APPROVED')
    .map((t) => ({ label: `${t.purpose} (${t.destination})`, value: String(t.id) }));

  return (
    <Formik
      initialValues={defaultInitialValues}
      validationSchema={ExpenseSchema}
      onSubmit={onSubmit}
    >
      {({ values, errors, touched }) => (
        <Form className="space-y-6 text-slate-700 animate-fade-in">
          {/* Linked coordinates */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
            <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider flex items-center gap-1">
              <Receipt className="w-4 h-4 text-brand-500" /> Expense Reference
            </h4>
            
            <Select
              label="Select Approved Trip Reference"
              name="tripRequestId"
              options={approvedTripsOptions}
              placeholder="Select an approved trip coordinate"
              required
            />

            <Input
              label="Claim Claim Title"
              name="title"
              type="text"
              placeholder="e.g. Travel sync dinner & cabs claim"
              required
            />

            <Input
              label="Brief Description"
              name="description"
              type="text"
              placeholder="Add specific notes or clients involved"
            />

            <Select
              label="Claim Base Currency"
              name="currency"
              options={currencyOptions}
              required
            />
          </div>

          {/* Expense Lines Dynamic Grid Array */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
            <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider flex items-center gap-1">
              <FileText className="w-4 h-4 text-brand-500" /> Claim Lines
            </h4>

            <FieldArray name="lines">
              {({ push, remove }) => (
                <div className="space-y-4">
                  {values.lines.map((line, index) => (
                    <div 
                      key={index} 
                      className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4 relative group"
                    >
                      {values.lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="absolute top-3 right-3 text-slate-400 hover:text-red-500 p-1 hover:bg-red-50 rounded-lg transition-colors animate-fade-in"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <span className="text-xs font-bold text-brand-600 block">Item Line #{index + 1}</span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Input
                          label="Spend Date"
                          name={`lines[${index}].expenseDate`}
                          type="date"
                          required
                        />
                        <Select
                          label="Category"
                          name={`lines[${index}].category`}
                          options={categories}
                          required
                        />
                        <Input
                          label="Amount Spent"
                          name={`lines[${index}].amount`}
                          type="number"
                          placeholder="0.00"
                          required
                        />
                      </div>

                      <Input
                        label="Purpose Details"
                        name={`lines[${index}].description`}
                        type="text"
                        placeholder="e.g. Business dinner with lead partners"
                        required
                      />

                      {/* File Uploader for receipt */}
                      <FileUpload
                        label="Attach Receipt bill / voucher (PDF or Images)"
                        name={`lines[${index}].receiptPath`}
                        required
                      />
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => push({
                      expenseDate: '',
                      category: 'HOTEL',
                      amount: '',
                      description: '',
                      receiptPath: ''
                    })}
                    icon={Plus}
                    className="w-full border-dashed"
                  >
                    Add Another Claim Item
                  </Button>
                </div>
              )}
            </FieldArray>
          </div>

          {/* Form Controls */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
            <Button
              variant="secondary"
              onClick={onCancel}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="flex-1 bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
            >
              File Claim Request
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default ExpenseClaimForm;
export { ExpenseSchema };
