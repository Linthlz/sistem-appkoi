import React, { useState, createContext, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState('light');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Try to fetch current user data
      fetchCurrentUser();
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
        
        // Set current user data from response
        const userData = response.user || response.data || { email };
        
        // Handle role yang mungkin array atau string
        if (userData.role) {
          userData.role = Array.isArray(userData.role) ? userData.role[0] : userData.role;
        }
        
        setCurrentUser(userData);
        setIsAuthenticated(true);
        
        return { success: true, role: userData.role || 'user' };
      }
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
      setCurrentUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Fetch user error:', error);
      logout();
    }
  };

  const registerUser = async (newUser) => {
    setLoading(true);
    try {
      const response = await authAPI.register(newUser);
      return { success: true, data: response };
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const users = await userAPI.getAll();
      setAllUsers(Array.isArray(users) ? users : users.data || []);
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
      
      // Update local state
      setAllUsers(prev =>
        prev.map(user =>
          user.id === userId ? { ...user, ...response } : user
        )
      );
      
      // If updating current user
      if (currentUser?.id === userId) {
        setCurrentUser(prev => ({ ...prev, ...response }));
      }
      
      return { success: true, data: response };
    } catch (error) {
      console.error('Update user error:', error);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    setLoading(true);
    try {
      await userAPI.delete(userId);
      
      // Update local state
      setAllUsers(prev => prev.filter(user => user.id !== userId));
      
      return { success: true };
    } catch (error) {
      console.error('Delete user error:', error);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('token');
    authAPI.logout();
  };

  const value = {
    // UI state
    isSidebarOpen,
    setSidebarOpen,
    theme,
    toggleTheme,
    
    // Auth state & methods
    isAuthenticated,
    currentUser,
    login,
    logout,
    loading,
    
    // Users state & methods
    allUsers,
    registerUser,
    fetchAllUsers,
    updateUser,
    deleteUser,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
