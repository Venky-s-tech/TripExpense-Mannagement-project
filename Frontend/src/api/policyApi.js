import axiosInstance from './axiosInstance';

export const policyApi = {
  getAllPolicies: async () => {
    const response = await axiosInstance.get('/policies');
    return response.data;
  },

  getCityTiers: async () => {
    const response = await axiosInstance.get('/policies/city-tiers');
    return response.data;
  },

  getPolicyByRole: async (role) => {
    const response = await axiosInstance.get(`/policies/role/${role}`);
    return response.data;
  }
};
