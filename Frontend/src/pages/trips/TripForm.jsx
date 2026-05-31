import React from 'react';
import { Formik, Form, FieldArray } from 'formik';
import * as Yup from 'yup';
import { Plus, Trash2, Calendar, Plane } from 'lucide-react';

import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

const TripFormSchema = Yup.object().shape({
  tripRequest: Yup.object().shape({
    purpose: Yup.string()
      .min(5, 'Purpose must be at least 5 characters')
      .required('Travel purpose is required'),
    destination: Yup.string()
      .min(3, 'Destination must be at least 3 characters')
      .required('Destination is required'),
    startDate: Yup.date()
      .required('Start Date is required'),
    endDate: Yup.date()
      .min(Yup.ref('startDate'), 'End Date must be after Start Date')
      .required('End Date is required')
  }),
  legs: Yup.array().of(
    Yup.object().shape({
      departureCity: Yup.string().required('Departure city is required'),
      arrivalCity: Yup.string().required('Arrival city is required'),
      travelMode: Yup.string().required('Travel mode is required'),
      travelDate: Yup.date().required('Travel date is required'),
      estimatedCost: Yup.number()
        .positive('Cost must be positive')
        .required('Estimated cost is required'),
      originalCurrency: Yup.string().required('Currency is required')
    })
  )
});

const TripForm = ({ onSubmit, onCancel, initialValues, loading }) => {
  const defaultInitialValues = {
    tripRequest: {
      purpose: '',
      destination: '',
      startDate: '',
      endDate: ''
    },
    legs: [
      {
        departureCity: '',
        arrivalCity: '',
        travelMode: 'FLIGHT',
        travelDate: '',
        estimatedCost: '',
        originalCurrency: 'USD',
        usdEquivalent: ''
      }
    ],
    visas: [
      {
        destinationCountry: '',
        requiresVisa: true,
        status: 'PENDING',
        notes: ''
      }
    ]
  };

  const travelModes = [
    { label: 'Flight', value: 'FLIGHT' },
    { label: 'Train', value: 'TRAIN' },
    { label: 'Cab', value: 'CAB' },
    { label: 'Bus', value: 'BUS' }
  ];

  const currencyOptions = [
    { label: 'USD ($)', value: 'USD' },
    { label: 'EUR (€)', value: 'EUR' },
    { label: 'INR (₹)', value: 'INR' },
    { label: 'GBP (£)', value: 'GBP' }
  ];

  const handleSubmitForm = (values) => {
    // Fill usdEquivalent
    const processedValues = {
      ...values,
      legs: values.legs.map((l) => ({
        ...l,
        usdEquivalent: parseFloat(l.estimatedCost || 0) // Simulating 1:1 conversion for mock
      }))
    };
    onSubmit(processedValues);
  };

  return (
    <Formik
      initialValues={initialValues || defaultInitialValues}
      validationSchema={TripFormSchema}
      onSubmit={handleSubmitForm}
    >
      {({ values, errors, touched }) => (
        <Form className="space-y-6 text-slate-700 animate-fade-in">
          {/* Section 1: Core Details */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
            <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider flex items-center gap-1">
              <Calendar className="w-4 h-4 text-brand-500" /> Basic Coordinates
            </h4>
            
            <Input
              label="Trip Purpose / Client Name"
              name="tripRequest.purpose"
              type="text"
              placeholder="e.g. Client onboarding workshops"
              required
            />
            
            <Input
              label="Primary Destination"
              name="tripRequest.destination"
              type="text"
              placeholder="e.g. London, UK"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                name="tripRequest.startDate"
                type="date"
                required
              />
              <Input
                label="End Date"
                name="tripRequest.endDate"
                type="date"
                required
              />
            </div>
          </div>

          {/* Section 2: Itinerary Legs Field Array */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider flex items-center gap-1">
                <Plane className="w-4 h-4 text-brand-500" /> Itinerary Legs
              </h4>
            </div>

            <FieldArray name="legs">
              {({ push, remove }) => (
                <div className="space-y-4">
                  {values.legs.map((leg, index) => (
                    <div 
                      key={index} 
                      className="p-4 rounded-xl border border-slate-200/60 bg-white shadow-sm space-y-3 relative group"
                    >
                      {values.legs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="absolute top-3 right-3 text-slate-400 hover:text-red-500 p-1 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove Leg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      
                      <span className="text-xs font-bold text-brand-600 block">Leg #{index + 1}</span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          label="Departure City"
                          name={`legs[${index}].departureCity`}
                          type="text"
                          placeholder="e.g. Bangalore"
                          required
                        />
                        <Input
                          label="Arrival City"
                          name={`legs[${index}].arrivalCity`}
                          type="text"
                          placeholder="e.g. London"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Select
                          label="Travel Mode"
                          name={`legs[${index}].travelMode`}
                          options={travelModes}
                          required
                        />
                        <Input
                          label="Travel Date"
                          name={`legs[${index}].travelDate`}
                          type="date"
                          required
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            label="Est. Cost"
                            name={`legs[${index}].estimatedCost`}
                            type="number"
                            placeholder="0.00"
                            required
                          />
                          <Select
                            label="Curr"
                            name={`legs[${index}].originalCurrency`}
                            options={currencyOptions}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => push({
                      departureCity: '',
                      arrivalCity: '',
                      travelMode: 'FLIGHT',
                      travelDate: '',
                      estimatedCost: '',
                      originalCurrency: 'USD',
                      usdEquivalent: ''
                    })}
                    icon={Plus}
                    className="w-full border-dashed"
                  >
                    Add Another Itinerary Leg
                  </Button>
                </div>
              )}
            </FieldArray>
          </div>

          {/* Section 3: Visas Requirements */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
            <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">
              Visa Information
            </h4>
            
            <FieldArray name="visas">
              {({ push, remove }) => (
                <div className="space-y-3">
                  {values.visas.map((visa, index) => (
                    <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end bg-white p-3 rounded-lg border border-slate-200/60 shadow-sm relative">
                      {values.visas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      
                      <div className="sm:col-span-2">
                        <Input
                          label="Destination Country"
                          name={`visas[${index}].destinationCountry`}
                          type="text"
                          placeholder="e.g. United Kingdom"
                        />
                      </div>
                      <div className="flex items-center h-12 pb-1">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
                          <input
                            type="checkbox"
                            name={`visas[${index}].requiresVisa`}
                            checked={values.visas[index].requiresVisa}
                            onChange={(e) => push(index, { ...values.visas[index], requiresVisa: e.target.checked })}
                            className="rounded text-brand-500 focus:ring-brand-400"
                          />
                          Requires Visas Stamping
                        </label>
                      </div>
                    </div>
                  ))}
                  
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => push({
                      destinationCountry: '',
                      requiresVisa: true,
                      status: 'PENDING',
                      notes: ''
                    })}
                    icon={Plus}
                    className="w-full border-dashed"
                  >
                    Add Visa Country
                  </Button>
                </div>
              )}
            </FieldArray>
          </div>

          {/* Form Actions */}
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
              Save Draft Request
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default TripForm;
