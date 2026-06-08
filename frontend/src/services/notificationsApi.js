import apiFetch from './api';

export const getNotifications = () => apiFetch('/core/notifications/');
export const markAllRead = () => apiFetch('/core/notifications/mark_all_read/', { method: 'POST' });
export const deleteNotification = (id) => apiFetch(`/core/notifications/${id}/`, { method: 'DELETE' });
export const markAsRead = (id) => apiFetch(`/core/notifications/${id}/`, { method: 'PATCH', body: JSON.stringify({ read: true }) });
