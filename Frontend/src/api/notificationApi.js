import axiosInstance from './axiosInstance';

export const notificationApi = {
  getMyNotifications: async () => {
    const response = await axiosInstance.get('/notifications');
    return response.data;
  },

  getUnreadNotifications: async () => {
    const response = await axiosInstance.get('/notifications/unread');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await axiosInstance.post(`/notifications/${id}/read`);
    return response.data;
  }
};
