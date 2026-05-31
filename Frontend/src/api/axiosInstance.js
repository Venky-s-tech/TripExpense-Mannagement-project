import axios from 'axios';
import { 
  INITIAL_USERS, 
  INITIAL_TRIPS, 
  INITIAL_EXPENSES, 
  INITIAL_ADVANCES, 
  INITIAL_POLICIES, 
  INITIAL_CITY_TIERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ANALYTICS_REPORTS 
} from '../utils/mockData';

// Initialize localStorage databases if not present
const initLocalStorage = () => {
  if (!localStorage.getItem('travel_users')) localStorage.setItem('travel_users', JSON.stringify(INITIAL_USERS));
  if (!localStorage.getItem('travel_trips')) localStorage.setItem('travel_trips', JSON.stringify(INITIAL_TRIPS));
  if (!localStorage.getItem('travel_expenses')) localStorage.setItem('travel_expenses', JSON.stringify(INITIAL_EXPENSES));
  if (!localStorage.getItem('travel_advances')) localStorage.setItem('travel_advances', JSON.stringify(INITIAL_ADVANCES));
  if (!localStorage.getItem('travel_policies')) localStorage.setItem('travel_policies', JSON.stringify(INITIAL_POLICIES));
  if (!localStorage.getItem('travel_city_tiers')) localStorage.setItem('travel_city_tiers', JSON.stringify(INITIAL_CITY_TIERS));
  if (!localStorage.getItem('travel_notifications')) localStorage.setItem('travel_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
  if (!localStorage.getItem('travel_reports')) localStorage.setItem('travel_reports', JSON.stringify(INITIAL_ANALYTICS_REPORTS));
};

initLocalStorage();

const API_BASE_URL = 'http://localhost:8080/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request Interceptor: Attach JWT Token if available
axiosInstance.interceptors.request.use(
  (config) => {
    const session = JSON.parse(localStorage.getItem('travel_session') || 'null');
    if (session && session.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Get current session user details
const getSessionUser = () => {
  return JSON.parse(localStorage.getItem('travel_session') || 'null');
};

// Local storage helper retrievers
const getDb = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const saveDb = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// State-based Mock Handler for intercepting request failures (e.g. backend down)
const handleMockFallback = (method, url, data, params) => {
  const cleanUrl = url.replace(API_BASE_URL, '').split('?')[0];
  const user = getSessionUser();
  
  console.log(`[MOCK ENGINE] Intercepted ${method.toUpperCase()} ${cleanUrl}`, { data, params });

  // 1. Authentication Endpoints
  if (cleanUrl === '/auth/login') {
    const { username, password } = data;
    const users = getDb('travel_users');
    const matchedUser = users.find(u => u.username === username);
    
    if (matchedUser) {
      const responsePayload = {
        accessToken: `mock-jwt-access-token-for-${matchedUser.role.toLowerCase()}`,
        refreshToken: `mock-jwt-refresh-token-${matchedUser.id}`,
        username: matchedUser.username,
        role: matchedUser.role,
        name: matchedUser.name
      };
      localStorage.setItem('travel_session', JSON.stringify(responsePayload));
      return { data: responsePayload };
    } else {
      throw { response: { status: 401, data: { message: 'Invalid username or password' } } };
    }
  }

  if (cleanUrl === '/auth/register') {
    const users = getDb('travel_users');
    const newUser = {
      id: Date.now(),
      username: data.username,
      name: data.name,
      role: data.role || 'EMPLOYEE',
      email: data.email
    };
    users.push(newUser);
    saveDb('travel_users', users);
    return { data: newUser };
  }

  // Check login for protected requests
  if (!user) {
    throw { response: { status: 401, data: { message: 'Unauthorized access' } } };
  }

  // 2. Trip Request Endpoints
  if (cleanUrl === '/trips/my-trips') {
    const trips = getDb('travel_trips');
    const myTrips = trips.filter(t => t.employee && t.employee.id === 1); // Mock mapping for Venkatesh (ID: 1)
    return { data: myTrips };
  }

  if (cleanUrl === '/trips/pending-approvals') {
    const trips = getDb('travel_trips');
    const pending = trips.filter(t => t.status === 'SUBMITTED');
    return { data: pending };
  }

  if (cleanUrl.startsWith('/trips/')) {
    const trips = getDb('travel_trips');
    const parts = cleanUrl.split('/');
    const tripId = parseInt(parts[2]);
    const tripIndex = trips.findIndex(t => t.id === tripId);
    
    if (parts.length === 3) {
      // GET single trip
      if (tripIndex !== -1) return { data: trips[tripIndex] };
      throw { response: { status: 404, data: { message: 'Trip not found' } } };
    }

    const action = parts[3];
    if (tripIndex === -1) throw { response: { status: 404, data: { message: 'Trip not found' } } };
    
    const trip = trips[tripIndex];
    if (action === 'submit') {
      trip.status = 'SUBMITTED';
    } else if (action === 'approve') {
      trip.status = 'APPROVED';
      trip.comments = params?.comments || 'Approved by Manager';
      trip.approvingManager = { id: 2, name: 'Sarah Connor' };
      
      // Create system notification for employee
      const notifications = getDb('travel_notifications');
      notifications.unshift({
        id: Date.now(),
        user: { id: 1, username: 'employee' },
        title: 'Trip Approved!',
        message: `Your trip to ${trip.destination} has been approved.`,
        read: false,
        createdAt: new Date().toISOString()
      });
      saveDb('travel_notifications', notifications);
    } else if (action === 'reject') {
      trip.status = 'REJECTED';
      trip.comments = params?.comments || 'Rejected due to budget guidelines';
      trip.approvingManager = { id: 2, name: 'Sarah Connor' };
    } else if (action === 'complete') {
      trip.status = 'COMPLETED';
    } else if (action === 'cancel') {
      trip.status = 'CANCELLED';
    }
    
    trips[tripIndex] = trip;
    saveDb('travel_trips', trips);
    return { data: trip };
  }

  if (cleanUrl === '/trips' && method === 'post') {
    const trips = getDb('travel_trips');
    const newTrip = {
      id: Date.now(),
      employee: { id: 1, name: user.name || 'Venkatesh Kumar', username: user.username },
      purpose: data.tripRequest.purpose,
      destination: data.tripRequest.destination,
      startDate: data.tripRequest.startDate,
      endDate: data.tripRequest.endDate,
      status: 'DRAFT',
      comments: '',
      legs: (data.legs || []).map((l, i) => ({ ...l, id: i + 1, bookingStatus: 'PENDING' })),
      visas: (data.visas || []).map((v, i) => ({ ...v, id: i + 1, status: 'PENDING' })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    trips.unshift(newTrip);
    saveDb('travel_trips', trips);
    return { data: newTrip };
  }

  // 3. Expense Claims
  if (cleanUrl === '/expenses/my-claims') {
    const claims = getDb('travel_expenses');
    return { data: claims };
  }

  if (cleanUrl.startsWith('/expenses/')) {
    const claims = getDb('travel_expenses');
    const parts = cleanUrl.split('/');
    const claimId = parseInt(parts[2]);
    const claimIndex = claims.findIndex(c => c.id === claimId);
    
    if (parts.length === 3) {
      if (claimIndex !== -1) return { data: claims[claimIndex] };
      throw { response: { status: 404, data: { message: 'Expense claim not found' } } };
    }

    const action = parts[3];
    if (claimIndex === -1) throw { response: { status: 404, data: { message: 'Expense claim not found' } } };
    
    const claim = claims[claimIndex];
    if (action === 'submit') {
      claim.status = 'SUBMITTED';
    } else if (action === 'approve') {
      claim.status = 'APPROVED';
      claim.comments = params?.comments || 'Approved expense claims';
    } else if (action === 'reject') {
      claim.status = 'REJECTED';
      claim.comments = params?.comments || 'Receipts missing or mismatch';
    } else if (action === 'reimburse') {
      claim.status = 'REIMBURSED';
      claim.reimbursements = [{
        id: Date.now(),
        disbursementDate: new Date().toISOString().split('T')[0],
        paymentMethod: data?.paymentMethod || 'BANK_TRANSFER',
        amount: claim.totalAmount,
        transactionReference: data?.transactionReference || `TXN${Date.now()}`
      }];
    }
    
    claims[claimIndex] = claim;
    saveDb('travel_expenses', claims);
    return { data: claim };
  }

  if (cleanUrl === '/expenses' && method === 'post') {
    const claims = getDb('travel_expenses');
    const trips = getDb('travel_trips');
    const trip = trips.find(t => t.id === parseInt(params.tripRequestId)) || { id: 101, purpose: 'General client sync', destination: 'Office' };
    
    const newClaim = {
      id: Date.now(),
      tripRequest: { id: trip.id, purpose: trip.purpose, destination: trip.destination },
      employee: { id: 1, name: user.name || 'Venkatesh Kumar' },
      title: data.title,
      description: data.description,
      status: 'DRAFT',
      comments: '',
      totalAmount: (data.lines || []).reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0),
      currency: data.currency || 'USD',
      createdAt: new Date().toISOString(),
      lines: (data.lines || []).map((l, i) => ({ ...l, id: i + 1 })),
      reimbursements: []
    };
    
    claims.unshift(newClaim);
    saveDb('travel_expenses', claims);
    return { data: newClaim };
  }

  // 4. Advances
  if (cleanUrl === '/advances/my-advances') {
    const advances = getDb('travel_advances');
    return { data: advances };
  }

  if (cleanUrl.startsWith('/advances/')) {
    const advances = getDb('travel_advances');
    const parts = cleanUrl.split('/');
    const advanceId = parseInt(parts[2]);
    const advIndex = advances.findIndex(a => a.id === advanceId);

    if (parts.length === 3) {
      if (advIndex !== -1) return { data: advances[advIndex] };
      throw { response: { status: 404, data: { message: 'Advance request not found' } } };
    }

    const action = parts[3];
    if (advIndex === -1) throw { response: { status: 404, data: { message: 'Advance request not found' } } };
    
    const adv = advances[advIndex];
    if (action === 'approve') {
      adv.status = 'APPROVED';
    } else if (action === 'disburse') {
      adv.status = 'DISBURSED';
    } else if (action === 'settle') {
      adv.status = 'SETTLED';
      adv.settlements = [{
        id: Date.now(),
        amountSettled: data.amountSettled,
        refundedOrClaimed: data.refundedOrClaimed || 'SETTLED',
        status: 'COMPLETED',
        notes: data.notes
      }];
    } else if (action === 'forfeit') {
      adv.status = 'FORFEITED';
    }
    
    advances[advIndex] = adv;
    saveDb('travel_advances', advances);
    return { data: adv };
  }

  if (cleanUrl === '/advances' && method === 'post') {
    const advances = getDb('travel_advances');
    const trips = getDb('travel_trips');
    const trip = trips.find(t => t.id === parseInt(params.tripRequestId)) || { id: 101, purpose: 'General client sync', destination: 'Office' };

    const newAdvance = {
      id: Date.now(),
      tripRequest: { id: trip.id, purpose: trip.purpose, destination: trip.destination },
      employee: { id: 1, name: user.name || 'Venkatesh Kumar' },
      amountRequested: parseFloat(data.amountRequested),
      currency: data.currency || 'USD',
      purpose: data.purpose,
      status: 'SUBMITTED',
      createdAt: new Date().toISOString(),
      settlements: []
    };

    advances.unshift(newAdvance);
    saveDb('travel_advances', advances);
    return { data: newAdvance };
  }

  // 5. Policies
  if (cleanUrl === '/policies') {
    return { data: getDb('travel_policies') };
  }

  if (cleanUrl === '/policies/city-tiers') {
    return { data: getDb('travel_city_tiers') };
  }

  if (cleanUrl.startsWith('/policies/role/')) {
    const role = cleanUrl.split('/')[3];
    const policies = getDb('travel_policies');
    const pol = policies.find(p => p.role === role);
    return { data: pol || policies[0] };
  }

  // 6. Notifications
  if (cleanUrl === '/notifications') {
    const notifications = getDb('travel_notifications');
    const myNotifs = notifications.filter(n => n.user.username === user.username);
    return { data: myNotifs };
  }

  if (cleanUrl === '/notifications/unread') {
    const notifications = getDb('travel_notifications');
    const unread = notifications.filter(n => n.user.username === user.username && !n.read);
    return { data: unread };
  }

  if (cleanUrl.endsWith('/read') && cleanUrl.startsWith('/notifications/')) {
    const notifs = getDb('travel_notifications');
    const id = parseInt(cleanUrl.split('/')[2]);
    const index = notifs.findIndex(n => n.id === id);
    if (index !== -1) {
      notifs[index].read = true;
      saveDb('travel_notifications', notifs);
    }
    return { status: 200 };
  }

  // 7. Reports & Analytics
  if (cleanUrl === '/reports') {
    return { data: getDb('travel_reports') };
  }

  if (cleanUrl === '/reports' && method === 'post') {
    const reports = getDb('travel_reports');
    const newReport = {
      id: Date.now(),
      title: params.title,
      reportType: params.reportType,
      parameters: params.parameters || '',
      generatedBy: user.username,
      createdAt: new Date().toISOString(),
      downloadUrl: '#'
    };
    reports.unshift(newReport);
    saveDb('travel_reports', reports);
    return { data: newReport };
  }

  throw { response: { status: 404, data: { message: 'Mock path not found' } } };
};

// Response Interceptor: Seamless Spring Boot with Smart Local Mock Fallback
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, code, message } = error;
    
    // Check if error is due to Network Connection Refused / Server Offline
    const isNetworkError = code === 'ERR_NETWORK' || code === 'ECONNREFUSED' || message.includes('Network Error');
    
    if (isNetworkError) {
      console.warn('[AXIOS CLIENT] Spring Boot backend is offline. Seamlessly falling back to Stateful Local Mock engine...');
      try {
        const mockResult = handleMockFallback(config.method, config.url, config.data ? JSON.parse(config.data) : null, config.params);
        return Promise.resolve(mockResult);
      } catch (mockError) {
        return Promise.reject(mockError);
      }
    }
    
    // Intercept 401 Unauthorized globally to clear sessions
    if (error.response && error.response.status === 401) {
      console.warn('[AXIOS CLIENT] 401 Unauthorized intercepted. Clearing session...');
      localStorage.removeItem('travel_session');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
export { getSessionUser };
