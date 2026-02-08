
import { createClient } from '@supabase/supabase-js';

/**
 * Anvi's Aura - Secure Supabase Connection
 * Pulls credentials from Vercel Environment Variables.
 */

const getSupabaseCredentials = () => {
  // Try both common naming patterns for maximum compatibility
  const url = process.env.VITE_SUPABASE_URL || '';
  const key = process.env.VITE_SUPABASE_ANON_KEY || '';

  return { url, key };
};

const { url, key } = getSupabaseCredentials();

// CRITICAL: We only initialize if the URL is a valid string. 
// If missing, we export a null or a dummy to prevent app crash (Blank Screen).
export const supabase = (url && url.startsWith('http'))
  ? createClient(url, key)
  : null;

if (!supabase) {
  console.error("⚠️ ANVI AURA ERROR: Supabase keys are missing or invalid in Vercel. App is running in Local-Only mode.");
}

