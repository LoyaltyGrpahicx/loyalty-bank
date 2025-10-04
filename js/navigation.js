import { supabase } from './supabase.js';

// Initialize navigation
async function initNavigation() {
    // Get all navigation elements
    const authNav = document.getElementById('authNav');
    const userNav = document.getElementById('userNav');
    const mobileAuthNav = document.getElementById('mobileAuthNav');
    const mobileUserNav = document.getElementById('mobileUserNav');

    // Check auth status
    const { data: { user } } = await supabase.auth.getUser();

    // Update desktop navigation
    if (authNav && userNav) {
        if (user) {
            authNav.classList.add('hidden');
            userNav.classList.remove('hidden');
        } else {
            authNav.classList.remove('hidden');
            userNav.classList.add('hidden');
        }
    }

    // Update mobile navigation
    if (mobileAuthNav && mobileUserNav) {
        if (user) {
            mobileAuthNav.classList.add('hidden');
            mobileUserNav.classList.remove('hidden');
        } else {
            mobileAuthNav.classList.remove('hidden');
            mobileUserNav.classList.add('hidden');
        }
    }

    // Set up auth state change listener
    supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN') {
            if (authNav) authNav.classList.add('hidden');
            if (userNav) userNav.classList.remove('hidden');
            if (mobileAuthNav) mobileAuthNav.classList.add('hidden');
            if (mobileUserNav) mobileUserNav.classList.remove('hidden');
        } else if (event === 'SIGNED_OUT') {
            if (authNav) authNav.classList.remove('hidden');
            if (userNav) userNav.classList.add('hidden');
            if (mobileAuthNav) mobileAuthNav.classList.remove('hidden');
            if (mobileUserNav) mobileUserNav.classList.add('hidden');
        }
    });
}

// Export functions
export { initNavigation };
