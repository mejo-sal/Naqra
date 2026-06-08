import apiFetch from './api';

export const sendChatMessage = (query) => apiFetch('/ai/chat/', { method: 'POST', body: JSON.stringify({ query }) });
export const getChatHistory = () => apiFetch('/ai/chat/');
