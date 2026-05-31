import axiosInstance from './axiosInstance';

export const tripApi = {
  getMyTrips: async () => {
    const response = await axiosInstance.get('/trips/my-trips');
    return response.data;
  },

  getPendingApprovals: async () => {
    const response = await axiosInstance.get('/trips/pending-approvals');
    return response.data;
  },

  getTrip: async (id) => {
    const response = await axiosInstance.get(`/trips/${id}`);
    return response.data;
  },

  createTrip: async (payload) => {
    // payload: { tripRequest: { purpose, destination, startDate, endDate }, legs: [...], visas: [...] }
    const response = await axiosInstance.post('/trips', payload);
    return response.data;
  },

  submitTrip: async (id) => {
    const response = await axiosInstance.post(`/trips/${id}/submit`);
    return response.data;
  },

  approveTrip: async (id, comments = '') => {
    const response = await axiosInstance.post(`/trips/${id}/approve`, null, {
      params: { comments }
    });
    return response.data;
  },

  rejectTrip: async (id, comments = '') => {
    const response = await axiosInstance.post(`/trips/${id}/reject`, null, {
      params: { comments }
    });
    return response.data;
  },

  completeTrip: async (id) => {
    const response = await axiosInstance.post(`/trips/${id}/complete`);
    return response.data;
  },

  cancelTrip: async (id) => {
    const response = await axiosInstance.post(`/trips/${id}/cancel`);
    return response.data;
  }
};
