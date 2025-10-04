import { authAPI } from './api.js';

// Check if user is authenticated
const isAuthenticated = () => {
    return localStorage.getItem('token') !== null;
};

// Get current user
const getCurrentUser = async () => {
    try {
        if (!isAuthenticated()) return null;
        const response = await authAPI.getCurrentUser();
        return response.data;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
};

// Login user
const login = async (email, password) => {
    try {
        const response = await authAPI.login({ email, password });
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Login error:', error);
        return { 
            success: false, 
            error: error.message || 'Invalid credentials. Please try again.' 
        };
    }
};

// Register user
const register = async (userData) => {
    try {
        const response = await authAPI.register(userData);
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Registration error:', error);
        return { 
            success: false, 
            error: error.message || 'Registration failed. Please try again.' 
        };
    }
};

// Logout user
const logout = () => {
    authAPI.logout();
    // Redirect to home page
    window.location.href = 'index.html';
};

// Forgot password
const forgotPassword = async (email) => {
    try {
        await authAPI.forgotPassword(email);
        return { success: true };
    } catch (error) {
        console.error('Forgot password error:', error);
        return { 
            success: false, 
            error: error.message || 'Failed to process forgot password request.' 
        };
    }
};

// Reset password
const resetPassword = async (token, newPassword) => {
    try {
        await authAPI.resetPassword(token, newPassword);
        return { success: true };
    } catch (error) {
        console.error('Reset password error:', error);
        return { 
            success: false, 
            error: error.message || 'Failed to reset password.' 
        };
    }
};

// Protect routes that require authentication
const requireAuth = (redirectTo = '/login.html') => {
    if (!isAuthenticated()) {
        // Store the current URL to redirect back after login
        sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
        window.location.href = redirectTo;
        return false;
    }
    return true;
};

export {
    isAuthenticated,
    getCurrentUser,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    requireAuth
};
