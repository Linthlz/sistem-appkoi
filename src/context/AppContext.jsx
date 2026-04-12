import React, { useState, createContext, useEffect, useCallback } from 'react';
import { authAPI, userAPI } from '../services/api';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState('light');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  // State khusus untuk init check — supaya ProtectedRoute tidak langsung redirect
  // sebelum kita sempat cek token
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchCurrentUser();
    } else {
      // Tidak ada token, langsung tandai sudah dicek
      setAuthChecked(true);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      if (response.token) {
        localStorage.setItem('token', response.token);
        const userData = response.user || response.data || { email };
        if (userData.role) {
          userData.role = Array.isArray(userData.role) ? userData.role[0] : userData.role;
        }
        setCurrentUser(userData);
        setIsAuthenticated(true);
        return { success: true, role: userData.role || 'user' };
      }
      return { success: false, message: 'Token tidak diterima dari server.' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.message || 'Email atau password salah!' };
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const userData = await userAPI.getCurrentUser();
      if (userData) {
        // Normalize role
        if (userData.role) {
          userData.role = Array.isArray(userData.role) ? userData.role[0] : userData.role;
        }
        setCurrentUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Fetch user error:', error);

      // PENTING: Jangan langsung logout saat fetch gagal.
      // Bisa karena network error sementara, bukan berarti token invalid.
      // Hanya logout jika token memang tidak ada.
      const token = localStorage.getItem('token');
      if (!token) {
        // Token memang sudah tidak ada
        setIsAuthenticated(false);
        setCurrentUser(null);
      } else {
        // Token masih ada tapi fetch gagal (mungkin network/server error)
        // Tetap anggap authenticated dengan data minimal dari token
        setIsAuthenticated(true);
        // Coba ambil info minimal dari localStorage jika ada
        const cachedUser = localStorage.getItem('user_data');
        if (cachedUser) {
          try { setCurrentUser(JSON.parse(cachedUser)); } catch {}
        }
      }
    } finally {
      setAuthChecked(true);
    }
  };

  // Simpan user data ke localStorage setiap kali currentUser berubah
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('user_data', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const registerUser = async (newUser) => {
    setLoading(true);
    try {
      const response = await authAPI.register(newUser);
      return { success: true, data: response };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const data = await userAPI.getAll();
      let users = [];
      if (Array.isArray(data)) {
        users = data;
      } else if (data?.Users && Array.isArray(data.Users)) {
        users = data.Users; // ← response pakai key "Users" (kapital)
      } else if (data?.data && Array.isArray(data.data)) {
        users = data.data;
      } else if (data?.users && Array.isArray(data.users)) {
        users = data.users;
      }
      setAllUsers(users);
      return users;
    } catch (error) {
      console.error('Fetch users error:', error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId, userData) => {
    setLoading(true);
    try {
      const response = await userAPI.update(userId, userData);
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, ...response } : u));
      if (currentUser?.id === userId) {
        setCurrentUser(prev => ({ ...prev, ...response }));
      }
      return { success: true, data: response };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    setLoading(true);
    try {
      await userAPI.delete(userId);
      setAllUsers(prev => prev.filter(u => u.id !== userId));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('token_expiry');
    localStorage.removeItem('user_data');
    authAPI.logout();
  };

  const value = {
    isSidebarOpen, setSidebarOpen,
    theme, toggleTheme,
    isAuthenticated, authChecked,
    currentUser,
    login, logout, loading,
    allUsers,
    registerUser, fetchAllUsers, updateUser, deleteUser,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};