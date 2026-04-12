// API Service untuk komunikasi dengan backend
const API_URL = import.meta.env.VITE_API_BASE_URL;
const API_V2_URL = import.meta.env.VITE_API_V2_URL;

// =================== TOKEN MANAGEMENT ===================
const TOKEN_KEY = 'token';
const TOKEN_EXPIRY_KEY = 'token_expiry';

// Default session: 8 jam
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);

  if (!token) return null;

  // Cek apakah token sudah expired di sisi frontend
  if (expiry && Date.now() > parseInt(expiry)) {
    clearToken();
    return null;
  }

  return token;
};

const setToken = (token, expiryMs = SESSION_DURATION_MS) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_EXPIRY_KEY, (Date.now() + expiryMs).toString());
};

const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
};

// Perpanjang sesi setiap ada aktivitas API yang berhasil
const refreshTokenExpiry = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    localStorage.setItem(TOKEN_EXPIRY_KEY, (Date.now() + SESSION_DURATION_MS).toString());
  }
};

// Redirect ke halaman login dengan pesan
const redirectToLogin = (message = 'Sesi Anda telah berakhir. Silakan login kembali.') => {
  clearToken();
  // Simpan pesan untuk ditampilkan di halaman login
  sessionStorage.setItem('auth_message', message);
  // Redirect ke login — sesuaikan path login project kamu
  window.location.href = '/login';
};

export const isAuthenticated = () => !!getToken();

export const getAuthMessage = () => {
  const msg = sessionStorage.getItem('auth_message');
  if (msg) sessionStorage.removeItem('auth_message');
  return msg;
};

// =================== HEADERS ===================
const getHeaders = (token = null, isFormData = false) => {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  const authToken = token || getToken();
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  headers['Accept'] = 'application/json';
  return headers;
};

// =================== RESPONSE HANDLER ===================
const handleResponse = async (response, requiresAuth = true) => {
  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401) {
      if (requiresAuth) {
        // Hanya redirect jika endpoint ini memang butuh auth
        redirectToLogin('Sesi Anda telah berakhir. Silakan login kembali.');
        throw new Error('Sesi berakhir. Mengalihkan ke halaman login...');
      }
      throw new Error('Autentikasi diperlukan.');
    }
    if (response.status === 403) {
      throw new Error('Akses ditolak. Anda tidak memiliki izin untuk melakukan tindakan ini.');
    }
    if (response.status === 422 && typeof data === 'object') {
      if (data.errors) {
        const messages = Object.values(data.errors).flat().join(' | ');
        throw new Error(messages);
      }
      throw new Error(data.message || 'Data tidak valid');
    }
    throw new Error((typeof data === 'object' && data?.message) || data || `HTTP Error: ${response.status}`);
  }

  // Perpanjang sesi setiap request berhasil
  refreshTokenExpiry();
  return data;
};

// =================== AUTH API ===================
export const authAPI = {
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: getHeaders(null, false),
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(response, false);
    if (data.token) setToken(data.token);
    return data;
  },

  register: async (userData) => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: getHeaders(null, false),
      body: JSON.stringify(userData),
    });
    return handleResponse(response, false);
  },

  logout: async () => {
    clearToken();
    return { success: true };
  },
};

// =================== USER API ===================
export const userAPI = {
  getAll: async () => {
    const response = await fetch(`${API_URL}/users`, { method: 'GET', headers: getHeaders() });
    return handleResponse(response);
  },
  create: async (userData) => {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },
  update: async (userId, userData) => {
    // Backend: PATCH /users/{public_id} — kirim JSON biasa
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: getHeaders(null, false),
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },
  delete: async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(response);
  },

  updateProfile: async (userId, userData) => {
    const formData = new FormData();
    formData.append('_method', 'PATCH');
    Object.keys(userData).forEach(key => { if (userData[key] != null) formData.append(key, userData[key]); });
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
};

// =================== NEWS API ===================
export const newsAPI = {
  // Public endpoint — requiresAuth: false supaya 401 tidak redirect login
  getAll: async () => {
    const response = await fetch(`${API_URL}/news`, { method: 'GET', headers: getHeaders() });
    return handleResponse(response, false);
  },
  create: async (formData) => {
    const response = await fetch(`${API_URL}/create-news`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  update: async (slug, formData) => {
    formData.append('_method', 'PATCH');
    const response = await fetch(`${API_URL}/update-news/${slug}`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-news/${slug}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(response);
  },
  getBySlug: async (slug) => {
    const response = await fetch(`${API_URL}/news/${slug}`, { method: 'GET' });
    return handleResponse(response, false);
  },
};

// =================== CERTIFICATE API ===================
export const certificateAPI = {
  getAll: async () => {
    const response = await fetch(`${API_URL}/sertifikasi`, { method: 'GET' });
    return handleResponse(response, false); // public
  },
  getBySlug: async (slug) => {
    const response = await fetch(`${API_URL}/sertifikasi/${slug}`, { method: 'GET' });
    return handleResponse(response, false);
  },
  create: async (formData) => {
    const response = await fetch(`${API_URL}/create-sertifikasi`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  update: async (slug, formData) => {
    formData.append('_method', 'PATCH');
    const response = await fetch(`${API_URL}/update-sertifikasi/${slug}`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-sertifikasi/${slug}`, {
      method: 'DELETE', headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// =================== KURIKULUM API ===================
export const kurikulumAPI = {
  getAll: async () => {
    const response = await fetch(`${API_URL}/kurikulum`, { method: 'GET' });
    return handleResponse(response, false); // public
  },
  create: async (kurData) => {
    const formData = new FormData();
    Object.keys(kurData).forEach(key => formData.append(key, kurData[key]));
    const response = await fetch(`${API_URL}/create-kurikulum`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-kurikulum/${slug}`, {
      method: 'DELETE', headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// =================== GENERIC API CALL ===================
export const apiCall = async (endpoint, options = {}) => {
  const { method = 'GET', body = null, isFormData = false, requiresAuth = true } = options;
  const config = { method, headers: getHeaders(null, isFormData) };
  if (body) config.body = isFormData ? body : JSON.stringify(body);
  const response = await fetch(`${API_URL}${endpoint}`, config);
  return handleResponse(response, requiresAuth);
};

// =================== JOURNAL API ===================
export const journalAPI = {
  // GET /journal — publik
  getAll: async () => {
    const response = await fetch(`${API_URL}/journal`, { method: 'GET' });
    return handleResponse(response, false);
  },
  // GET /journal/{slug}
  getBySlug: async (slug) => {
    const response = await fetch(`${API_URL}/journal/${slug}`, { method: 'GET' });
    return handleResponse(response, false);
  },
  // POST /create-journal — admin
  create: async (formData) => {
    const response = await fetch(`${API_URL}/create-journal`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  // PATCH /update-journal/{slug} — admin (method spoofing)
  update: async (slug, formData) => {
    formData.append('_method', 'PATCH');
    const response = await fetch(`${API_URL}/update-journal/${slug}`, {
      method: 'POST', headers: getHeaders(null, true), body: formData,
    });
    return handleResponse(response);
  },
  // DELETE /delete-journal/{slug} — admin
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-journal/${slug}`, {
      method: 'DELETE', headers: getHeaders(),
    });
    return handleResponse(response);
  },
};