// API Service untuk komunikasi dengan backend
const API_URL = import.meta.env.VITE_API_BASE_URL; // Laravel API (Port 8000)
const API_V2_URL = import.meta.env.VITE_API_V2_URL; // Node.js API (Port 3000)

// Store token in localStorage
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const clearToken = () => localStorage.removeItem('token');

// Helper untuk membuat headers
const getHeaders = (token = null, isFormData = false) => {
  const headers = {};
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const authToken = token || getToken();
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  // Add Accept header
  headers['Accept'] = 'application/json';

  return headers;
};

// Helper untuk handle response
const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  let data;
  
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    // Handle specific error codes
    if (response.status === 403) {
      throw new Error('Akses ditolak. Anda tidak memiliki izin untuk melakukan tindakan ini.');
    }
    if (response.status === 401) {
      clearToken();
      throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
    }
    throw new Error(data.message || data || `HTTP Error: ${response.status}`);
  }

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
    const data = await handleResponse(response);
    
    // Store token if login successful
    if (data.token) {
      setToken(data.token);
    }
    
    return data;
  },

  register: async (userData) => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: getHeaders(null, false),
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  logout: async () => {
    clearToken();
    return { success: true };
  },
};

// =================== USER API ===================
export const userAPI = {
  // Get all users (admin)
  getAll: async () => {
    const response = await fetch(`${API_URL}/users/`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Create user (admin)
  create: async (userData) => {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  // Update user
  update: async (userId, userData) => {
    const formData = new FormData();
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key]);
    });

    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },

  // Delete user (admin)
  delete: async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Get current user data
  getCurrentUser: async () => {
    const response = await fetch(`${API_URL}/user-data`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Update current user
  updateProfile: async (userId, userData) => {
    const formData = new FormData();
    Object.keys(userData).forEach(key => {
      formData.append(key, userData[key]);
    });

    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },
};

// =================== NEWS API ===================
export const newsAPI = {
  // Get all news
  getAll: async () => {
    const response = await fetch(`${API_URL}/news`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Create news (admin)
  create: async (newsData) => {
    const formData = new FormData();
    Object.keys(newsData).forEach(key => {
      if (newsData[key] !== null && newsData[key] !== undefined) {
        formData.append(key, newsData[key]);
      }
    });

    const response = await fetch(`${API_URL}/create-news`, {
      method: 'POST',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },

  // Update news (admin) - VERSI LENGKAP dengan debugging
  update: async (slug, newsData) => {
    console.log('=== NEWS UPDATE DEBUG ===');
    console.log('Slug:', slug);
    console.log('News Data:', newsData);
    console.log('Token:', getToken() ? 'Token exists' : 'No token');
    
    const formData = new FormData();
    
    // Append all data fields
    Object.keys(newsData).forEach(key => {
      if (newsData[key] !== null && newsData[key] !== undefined) {
        formData.append(key, newsData[key]);
        console.log(`Appended: ${key} =`, newsData[key]);
      }
    });
    
    // Laravel workaround: Add _method for PATCH
    formData.append('_method', 'PATCH');
    console.log('_method: PATCH appended');

    const headers = getHeaders(null, true);
    console.log('Headers:', headers);
    
    const url = `${API_URL}/update-news/${slug}`;
    console.log('Request URL:', url);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: formData,
      });
      
      console.log('Response Status:', response.status);
      console.log('Response Status Text:', response.statusText);
      
      return await handleResponse(response);
    } catch (error) {
      console.error('Update Error:', error);
      throw error;
    }
  },

  // Delete news
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-news/${slug}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Get news by slug
  getBySlug: async (slug) => {
    const response = await fetch(`${API_URL}/news/${slug}`, {
      method: 'GET',
    });
    return handleResponse(response);
  },
};

// =================== CERTIFICATE API ===================
export const certificateAPI = {
  // Get all certificates
  getAll: async () => {
    const response = await fetch(`${API_URL}/certificate`, {
      method: 'GET',
    });
    return handleResponse(response);
  },

  // Create certificate (admin)
  create: async (certData) => {
    const formData = new FormData();
    Object.keys(certData).forEach(key => {
      if (key !== 'certificate_file') {
        formData.append(key, certData[key]);
      } else {
        formData.append('sertificate_file', certData[key]);
      }
    });

    const response = await fetch(`${API_URL}/create-sertifikasi`, {
      method: 'POST',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },

  // Update certificate
  update: async (certId, certData) => {
    const formData = new FormData();
    Object.keys(certData).forEach(key => {
      formData.append(key, certData[key]);
    });

    const response = await fetch(`${API_URL}/certificate/${certId}`, {
      method: 'PUT',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },

  // Delete certificate
  delete: async (certId) => {
    const response = await fetch(`${API_URL}/certificate/${certId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// =================== KURIKULUM API ===================
export const kurikulumAPI = {
  // Get all kurikulum
  getAll: async () => {
    const response = await fetch(`${API_URL}/kurikulum`, {
      method: 'GET',
    });
    return handleResponse(response);
  },

  // Create kurikulum (admin)
  create: async (kurData) => {
    const formData = new FormData();
    Object.keys(kurData).forEach(key => {
      formData.append(key, kurData[key]);
    });

    const response = await fetch(`${API_URL}/create-kurikulum`, {
      method: 'POST',
      headers: getHeaders(null, true),
      body: formData,
    });
    return handleResponse(response);
  },

  // Delete kurikulum
  delete: async (slug) => {
    const response = await fetch(`${API_URL}/delete-kurikulum/${slug}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// =================== GENERIC API CALL ===================
export const apiCall = async (endpoint, options = {}) => {
  const {
    method = 'GET',
    body = null,
    isFormData = false,
  } = options;

  const config = {
    method,
    headers: getHeaders(null, isFormData),
  };

  if (body) {
    if (!isFormData) {
      config.body = JSON.stringify(body);
    } else {
      config.body = body;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);
  return handleResponse(response);
};