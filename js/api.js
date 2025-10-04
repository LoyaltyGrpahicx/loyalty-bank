const API_URL = 'http://localhost:5501/api/v1';

// Helper function to handle responses
const handleResponse = async (response) => {
    const data = await response.json();
    if (!response.ok) {
        const error = (data && data.message) || response.statusText;
        return Promise.reject(error);
    }
    return data;
};

// Set auth token in headers
const setAuthToken = (token) => {
    if (token) {
        localStorage.setItem('token', token);
    } else {
        localStorage.removeItem('token');
    }
};

// Get auth token
const getAuthToken = () => {
    return localStorage.getItem('token');
};

// Auth API
export const authAPI = {
    register: async (userData) => {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        return handleResponse(response);
    },
    
    login: async (credentials) => {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        });
        const data = await handleResponse(response);
        if (data.token) {
            setAuthToken(data.token);
        }
        return data;
    },
    
    getCurrentUser: async () => {
        const token = getAuthToken();
        if (!token) return null;
        
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    },
    
    logout: () => {
        setAuthToken(null);
    },
    
    forgotPassword: async (email) => {
        const response = await fetch(`${API_URL}/auth/forgotpassword`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email })
        });
        return handleResponse(response);
    },
    
    resetPassword: async (token, newPassword) => {
        const response = await fetch(`${API_URL}/auth/resetpassword/${token}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ password: newPassword })
        });
        return handleResponse(response);
    }
};

// Add more API modules as needed (accounts, transactions, etc.)
// Example:
/*
export const accountsAPI = {
    getAccounts: async () => {
        const token = getAuthToken();
        const response = await fetch(`${API_URL}/accounts`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    },
    // ... other account related methods
};
*/
