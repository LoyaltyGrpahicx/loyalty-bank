import { supabase } from './supabase.js';

// Function to check if user is authenticated
async function checkAuth() {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
}

// Function to redirect to login if not authenticated
export async function requireAuth() {
    const { user, error } = await checkAuth();
    if (error || !user) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Function to redirect to accounts if already authenticated
export async function redirectIfAuthenticated() {
    const { user, error } = await checkAuth();
    if (user && !error) {
        window.location.href = 'accounts.html';
        return true;
    }
    return false;
}

// Function to get current user data
export async function getCurrentUser() {
    const { user, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
}

// Function to sign out
export async function signOut() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error signing out:', error);
        throw error;
    }
}

// Initialize auth state listener
export function initAuth() {
    supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth state changed:', event);
        if (event === 'SIGNED_OUT') {
            window.location.href = 'login.html';
        }
    });
}

// Initialize auth when script loads
initAuth();
