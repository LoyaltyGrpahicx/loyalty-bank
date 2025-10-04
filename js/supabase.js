import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export const supabase = createClient(
    'https://bcmezywdktghdoniymgu.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJjbWV6eXdka3RnaGRvbml5bWd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1MjI1ODksImV4cCI6MjA3NTA5ODU4OX0.mxtIGEZ6D5_ewUPB_qAQvei8aVNl6H1CXwrtQ1tcF-U',
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
            flowType: 'pkce',
            storage: window.localStorage,
            storageKey: 'sb-auth',
            redirectTo: 'http://localhost:8000/accounts.html'
        }
    }
);

// Test connection to Supabase
export const testConnection = async () => {
    try {
        // First, try a simple query to test the connection
        const { data, error } = await supabase
            .from('test_connection')
            .select('*')
            .limit(1);
            
        if (error) throw error;
        return { 
            connected: true, 
            message: 'Successfully connected to Supabase!',
            data: data || 'No data returned (this is normal for an empty table)'
        };
    } catch (error) {
        console.error('Supabase connection error:', error);
        
        // If the error is about the table not existing, the connection is working
        if (error.message.includes('relation "public.test_connection" does not exist')) {
            return {
                connected: true,
                message: 'Connection successful, but the test table does not exist.',
                instructions: 'Please create a table named "test_connection" in your Supabase database.'
            };
        }
        
        return { 
            connected: false, 
            error: error.message,
            details: 'Please check your Supabase URL and API key.'
        };
    }
};

// Auth functions
export const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: 'http://localhost:8000/accounts.html',
            data: {
                email_confirm: true  // Mark that we've handled email confirmation
            }
        }
    });
    
    // If there's no error, check if we need to verify email
    if (!error && data?.user?.identities?.length === 0) {
        return {
            error: { message: 'This email is already registered' }
        };
    }
    
    return { 
        data, 
        error,
        // If there's no error, the user is created and we can proceed
        // Email verification will be handled separately
        requiresEmailVerification: !error && data?.user?.identities?.length > 0
    };
};

export const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });
    return { data, error };
};

export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
};

export const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
};

export const isAuthenticated = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
};

// Protect routes that require authentication
export const requireAuth = async (redirectTo = '/login.html') => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        // Store the current URL to redirect back after login
        sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
        window.location.href = redirectTo;
        return false;
    }
    return true;
};
