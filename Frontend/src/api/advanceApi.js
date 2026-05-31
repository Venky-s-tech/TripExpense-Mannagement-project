import axiosInstance from './axiosInstance';

export const advanceApi = {
  getMyAdvances: async () => {
    const response = await axiosInstance.get('/advances/my-advances');
    return response.data;
  },

  getAdvance: async (id) => {
    const response = await axiosInstance.get(`/advances/${id}`);
    return response.data;
  },

  createAdvance: async (tripRequestId, advanceData) => {
    // advanceData: { amountRequested, currency, purpose }
    const response = await axiosInstance.post('/advances', advanceData, {
      params: { tripRequestId }
    });
    return response.data;
  },

  approveAdvance: async (id) => {
    const response = await axiosInstance.post(`/advances/${id}/approve`);
    return response.data;
  },

  disburseAdvance: async (id) => {
    const response = await axiosInstance.post(`/advances/${id}/disburse`);
    return response.data;
  },

  settleAdvance: async (id, settlementData) => {
    // settlementData: { amountSettled, refundedOrClaimed, notes }
    const response = await axiosInstance.post(`/advances/${id}/settle`, settlementData);
    return response.data;
  },

  forfeitAdvance: async (id) => {
    const response = await axiosInstance.post(`/advances/${id}/forfeit`);
    return response.data;
  }
};
