import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('userId');
  const userRole = localStorage.getItem('userRole');
  if (userId) config.headers['X-User-Id'] = userId;
  if (userRole) config.headers['X-User-Role'] = userRole;
  return config;
});

export const documentAPI = {
  upload: async (formData) => {
    const res = await api.post('/docs/upload/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data;
  },
  getAll: async () => (await api.get('/docs/')).data,
  getById: async (id) => (await api.get(`/docs/${id}/`)).data,
  updateStatus: async (id, status) => (await api.post(`/docs/${id}/status/`, { status })).data,
  verifyByHash: async ({ doc_id, file_hash }) => (await api.post('/verify/', { doc_id, file_hash })).data,
  verifyByFile: async (docId, file) => {
    const fd = new FormData();
    fd.append('doc_id', docId);
    fd.append('file', file);
    return (await api.post('/verify/file/', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
  },
  
  // Notification endpoints
  getNotifications: async (queryParams = '') => {
    const url = queryParams ? `/notifications/?${queryParams}` : '/notifications/';
    return (await api.get(url)).data;
  },
  getNotificationSummary: async () => (await api.get('/notifications/summary/')).data,
  markNotificationRead: async (notificationId) => (await api.post(`/notifications/${notificationId}/read/`)).data,
  markAllNotificationsRead: async () => (await api.post('/notifications/read-all/')).data,
  deleteNotification: async (notificationId) => (await api.delete(`/notifications/${notificationId}/`)).data,
};

export default api;


