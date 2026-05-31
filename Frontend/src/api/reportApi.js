import axiosInstance from './axiosInstance';

export const reportApi = {
  getAllReports: async () => {
    const response = await axiosInstance.get('/reports');
    return response.data;
  },

  generateReport: async (title, reportType, parameters = '') => {
    const response = await axiosInstance.post('/reports', null, {
      params: { title, reportType, parameters }
    });
    return response.data;
  }
};
