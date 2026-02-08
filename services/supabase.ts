import { createClient } from '@supabase/supabase-js';

// Accessing Vercel Environment Variables securely
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase credentials missing. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your Vercel Environment Variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
