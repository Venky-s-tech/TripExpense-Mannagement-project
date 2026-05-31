import axiosInstance from './axiosInstance';

export const expenseApi = {
  getMyClaims: async () => {
    const response = await axiosInstance.get('/expenses/my-claims');
    return response.data;
  },

  getClaim: async (claimId) => {
    const response = await axiosInstance.get(`/expenses/${claimId}`);
    return response.data;
  },

  getClaimLines: async (claimId) => {
    const response = await axiosInstance.get(`/expenses/${claimId}/lines`);
    return response.data;
  },

  createClaim: async (tripRequestId, claimData) => {
    // claimData: { title, description, currency, lines: [...] }
    const response = await axiosInstance.post('/expenses', claimData, {
      params: { tripRequestId }
    });
    return response.data;
  },

  submitClaim: async (claimId) => {
    const response = await axiosInstance.post(`/expenses/${claimId}/submit`);
    return response.data;
  },

  approveClaim: async (claimId, comments = '') => {
    const response = await axiosInstance.post(`/expenses/${claimId}/approve`, null, {
      params: { comments }
    });
    return response.data;
  },

  rejectClaim: async (claimId, comments = '') => {
    const response = await axiosInstance.post(`/expenses/${claimId}/reject`, null, {
      params: { comments }
    });
    return response.data;
  },

  reimburseClaim: async (claimId, reimbursementDetails) => {
    // reimbursementDetails: { paymentMethod, transactionReference }
    const response = await axiosInstance.post(`/expenses/${claimId}/reimburse`, reimbursementDetails);
    return response.data;
  }
};
