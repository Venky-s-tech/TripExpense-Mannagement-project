// Initial pre-seeded enterprise database state
export const INITIAL_USERS = [
  { id: 1, username: 'employee', name: 'Venkatesh Kumar', role: 'EMPLOYEE', email: 'venkatesh@company.com' },
  { id: 2, username: 'manager', name: 'Sarah Connor (Approving Manager)', role: 'APPROVING_MANAGER', email: 'sarah@company.com' },
  { id: 3, username: 'finance', name: 'John Doe (Finance Executive)', role: 'FINANCE_EXECUTIVE', email: 'john@company.com' },
  { id: 4, username: 'admin', name: 'Alex Mercer (Travel Admin)', role: 'TRAVEL_ADMIN', email: 'alex@company.com' },
  { id: 5, username: 'desk', name: 'Clara Oswald (Travel Desk Coordinator)', role: 'TRAVEL_DESK_COORDINATOR', email: 'clara@company.com' },
  { id: 6, username: 'compliance', name: 'Harvey Specter (Compliance Officer)', role: 'COMPLIANCE_OFFICER', email: 'harvey@company.com' }
];

export const INITIAL_POLICIES = [
  {
    id: 1,
    role: 'EMPLOYEE',
    dailyAllowance: 100.00,
    hotelLimitPerNight: 150.00,
    flightClassAllowed: 'ECONOMY',
    cabLimitPerTrip: 50.00,
    description: 'Standard travel guidelines for non-managerial staff. Flight bookings must be economy class only.'
  },
  {
    id: 2,
    role: 'APPROVING_MANAGER',
    dailyAllowance: 180.00,
    hotelLimitPerNight: 250.00,
    flightClassAllowed: 'BUSINESS',
    cabLimitPerTrip: 100.00,
    description: 'Premium travel policy for managers and division heads. Business class allowed for flights > 6 hours.'
  },
  {
    id: 3,
    role: 'TRAVEL_ADMIN',
    dailyAllowance: 250.00,
    hotelLimitPerNight: 350.00,
    flightClassAllowed: 'BUSINESS',
    cabLimitPerTrip: 150.00,
    description: 'Executive tier travel policy. Direct premium bookings allowed.'
  }
];

export const INITIAL_CITY_TIERS = [
  { id: 1, cityName: 'New York', tier: 'TIER_A', allowanceMultiplier: 1.5 },
  { id: 2, cityName: 'London', tier: 'TIER_A', allowanceMultiplier: 1.4 },
  { id: 3, cityName: 'San Francisco', tier: 'TIER_A', allowanceMultiplier: 1.5 },
  { id: 4, cityName: 'Mumbai', tier: 'TIER_B', allowanceMultiplier: 1.0 },
  { id: 5, cityName: 'Bangalore', tier: 'TIER_B', allowanceMultiplier: 0.9 },
  { id: 6, cityName: 'Chicago', tier: 'TIER_A', allowanceMultiplier: 1.2 },
  { id: 7, cityName: 'Dublin', tier: 'TIER_B', allowanceMultiplier: 1.1 }
];

export const INITIAL_TRIPS = [
  {
    id: 101,
    employee: { id: 1, name: 'Venkatesh Kumar', username: 'employee' },
    purpose: 'Client Onboarding & Training Workshops',
    destination: 'London, UK',
    startDate: '2026-06-15',
    endDate: '2026-06-22',
    status: 'APPROVED',
    comments: 'Approved. Ensure hotel is booked within compliance limits.',
    approvingManager: { id: 2, name: 'Sarah Connor (Approving Manager)' },
    createdAt: '2026-05-10T10:30:00Z',
    updatedAt: '2026-05-11T14:20:00Z',
    legs: [
      {
        id: 1,
        departureCity: 'Bangalore',
        arrivalCity: 'London',
        travelMode: 'FLIGHT',
        travelDate: '2026-06-15',
        carrierDetails: 'British Airways BA-118',
        bookingReference: 'BA8792X',
        estimatedCost: 850.00,
        originalCurrency: 'USD',
        usdEquivalent: 850.00,
        bookingStatus: 'BOOKED'
      },
      {
        id: 2,
        departureCity: 'London',
        arrivalCity: 'Bangalore',
        travelMode: 'FLIGHT',
        travelDate: '2026-06-22',
        carrierDetails: 'British Airways BA-119',
        bookingReference: 'BA8793Y',
        estimatedCost: 890.00,
        originalCurrency: 'USD',
        usdEquivalent: 890.00,
        bookingStatus: 'BOOKED'
      }
    ],
    visas: [
      {
        id: 1,
        destinationCountry: 'United Kingdom',
        requiresVisa: true,
        status: 'APPROVED',
        notes: 'Business visitor visa successfully stamped.'
      }
    ]
  },
  {
    id: 102,
    employee: { id: 1, name: 'Venkatesh Kumar', username: 'employee' },
    purpose: 'Annual Partner Conference 2026',
    destination: 'New York, USA',
    startDate: '2026-07-10',
    endDate: '2026-07-16',
    status: 'SUBMITTED',
    comments: '',
    approvingManager: { id: 2, name: 'Sarah Connor (Approving Manager)' },
    createdAt: '2026-05-28T09:00:00Z',
    updatedAt: '2026-05-28T09:15:00Z',
    legs: [
      {
        id: 3,
        departureCity: 'Bangalore',
        arrivalCity: 'New York',
        travelMode: 'FLIGHT',
        travelDate: '2026-07-10',
        carrierDetails: 'Qatar Airways QR-729',
        bookingReference: 'QR442A',
        estimatedCost: 1200.00,
        originalCurrency: 'USD',
        usdEquivalent: 1200.00,
        bookingStatus: 'PENDING'
      }
    ],
    visas: [
      {
        id: 2,
        destinationCountry: 'United States',
        requiresVisa: true,
        status: 'PENDING',
        notes: 'B1/B2 Visa Interview scheduled on June 10.'
      }
    ]
  },
  {
    id: 103,
    employee: { id: 1, name: 'Venkatesh Kumar', username: 'employee' },
    purpose: 'Product Strategy Sync with R&D Team',
    destination: 'Dublin, Ireland',
    startDate: '2026-08-01',
    endDate: '2026-08-05',
    status: 'DRAFT',
    comments: '',
    approvingManager: null,
    createdAt: '2026-05-29T11:45:00Z',
    updatedAt: '2026-05-29T11:45:00Z',
    legs: [],
    visas: []
  }
];

export const INITIAL_EXPENSES = [
  {
    id: 201,
    tripRequest: { id: 101, purpose: 'Client Onboarding & Training Workshops', destination: 'London, UK' },
    employee: { id: 1, name: 'Venkatesh Kumar' },
    title: 'London Client Sync Reimbursement Claim',
    description: 'Hotel stay and local cabs during London onboarding workshops.',
    status: 'SUBMITTED',
    comments: '',
    totalAmount: 1120.00,
    currency: 'USD',
    createdAt: '2026-05-25T16:00:00Z',
    lines: [
      {
        id: 1,
        expenseDate: '2026-06-16',
        category: 'HOTEL',
        amount: 900.00,
        currency: 'USD',
        description: '7 nights stay at London City Hotel',
        receiptPath: 'receipt_hotel_101.pdf'
      },
      {
        id: 2,
        expenseDate: '2026-06-18',
        category: 'CAB',
        amount: 120.00,
        currency: 'USD',
        description: 'Taxis to and from client office',
        receiptPath: 'receipt_cab_101.png'
      },
      {
        id: 3,
        expenseDate: '2026-06-19',
        category: 'MEAL',
        amount: 100.00,
        currency: 'USD',
        description: 'Dinner with customer leads',
        receiptPath: 'receipt_meal_101.png'
      }
    ],
    reimbursements: []
  }
];

export const INITIAL_ADVANCES = [
  {
    id: 301,
    tripRequest: { id: 101, purpose: 'Client Onboarding & Training Workshops', destination: 'London, UK' },
    employee: { id: 1, name: 'Venkatesh Kumar' },
    amountRequested: 500.00,
    currency: 'USD',
    purpose: 'Cash allowance for meals and local travel',
    status: 'DISBURSED',
    approvingManager: { id: 2, name: 'Sarah Connor (Approving Manager)' },
    createdAt: '2026-05-12T11:00:00Z',
    settlements: [
      {
        id: 1,
        amountSettled: 450.00,
        refundedOrClaimed: 'REFUND_DUE',
        remainingAmount: 50.00,
        status: 'PENDING',
        notes: 'Spent $450. Returning $50 unused cash.'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 401,
    user: { id: 1, username: 'employee' },
    title: 'Trip Request Approved',
    message: 'Your trip request to London (ID: 101) has been approved by Sarah Connor.',
    read: false,
    createdAt: '2026-05-11T14:20:00Z'
  },
  {
    id: 402,
    user: { id: 1, username: 'employee' },
    title: 'Advance Cash Disbursed',
    message: 'Your request for $500 advance cash has been successfully disbursed by Finance.',
    read: false,
    createdAt: '2026-05-13T09:10:00Z'
  },
  {
    id: 403,
    user: { id: 2, username: 'manager' },
    title: 'Pending Trip Approval',
    message: 'Venkatesh Kumar submitted a trip request to New York (ID: 102) for your approval.',
    read: false,
    createdAt: '2026-05-28T09:15:00Z'
  }
];

export const INITIAL_ANALYTICS_REPORTS = [
  {
    id: 501,
    title: 'Q1 Travel Expense Summary',
    reportType: 'EXPENSE_BY_CATEGORY',
    parameters: 'quarter=Q1&year=2026',
    generatedBy: 'finance',
    createdAt: '2026-04-01T10:00:00Z',
    downloadUrl: '#'
  },
  {
    id: 502,
    title: 'Annual Carbon Compliance Audit',
    reportType: 'COMPLIANCE_COMPACT',
    parameters: 'year=2025',
    generatedBy: 'compliance',
    createdAt: '2026-05-05T14:30:00Z',
    downloadUrl: '#'
  }
];
