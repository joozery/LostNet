// API Service for Backend Communication

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Get token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Set token to localStorage
const setToken = (token) => {
  localStorage.setItem('token', token);
};

// Remove token from localStorage
const removeToken = () => {
  localStorage.removeItem('token');
};

// Fetch wrapper with auth
const fetchAPI = async (url, options = {}) => {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

// Auth APIs
export const auth = {
  register: async (data) => {
    const result = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (result.token) setToken(result.token);
    return result;
  },

  login: async (data) => {
    const result = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (result.token) setToken(result.token);
    return result;
  },

  logout: () => {
    removeToken();
    return Promise.resolve();
  },

  getCurrentUser: () => fetchAPI('/auth/me'),

  updateProfile: (data) => fetchAPI('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Posts APIs
export const posts = {
  getAll: (params = {}) => {
    // Filter out undefined values
    const cleanParams = Object.entries(params).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value;
      }
      return acc;
    }, {});
    const query = new URLSearchParams(cleanParams).toString();
    return fetchAPI(`/posts${query ? `?${query}` : ''}`);
  },

  getById: (id) => fetchAPI(`/posts/${id}`),

  create: (data) => fetchAPI('/posts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  update: (id, data) => fetchAPI(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  delete: (id) => fetchAPI(`/posts/${id}`, {
    method: 'DELETE',
  }),
};

// Chats APIs
export const chats = {
  getOrCreate: (data) => fetchAPI('/chats/create', {
    method: 'POST',
    body: JSON.stringify(data), // { peerId, postId, postTitle, postRef }
  }),

  getUserChats: () => fetchAPI('/chats'),

  getMessages: (chatId) => fetchAPI(`/chats/${chatId}/messages`),

  sendMessage: (chatId, message) => fetchAPI(`/chats/${chatId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  }),
};

// Notifications APIs
export const notifications = {
  getAll: () => fetchAPI('/notifications'),

  markAsRead: (id) => fetchAPI(`/notifications/${id}/read`, {
    method: 'PUT',
  }),

  markAllAsRead: () => fetchAPI('/notifications/read-all', {
    method: 'PUT',
  }),
};

// Upload API
export const upload = {
  image: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getToken();
    const response = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  },
};

// Claims API
export const claims = {
  create: (chatId, postId, contact) => fetchAPI('/claims', {
    method: 'POST',
    body: JSON.stringify({ chatId, postId, contact }),
  }),

  confirm: (claimId) => fetchAPI(`/claims/${claimId}/confirm`, {
    method: 'PUT',
  }),

  getByChatId: (chatId) => fetchAPI(`/claims/chat/${chatId}`),
};

export default {
  auth,
  posts,
  chats,
  notifications,
  upload,
  claims,
};

