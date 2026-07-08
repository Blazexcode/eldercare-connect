import { createClient } from '@supabase/supabase-js';

// Retrieve processes variables from Vite environment configurations
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Instantiate safe client. Log warning indicators if credentials are empty.
// In such cases, the system context falls back gracefully to Local Sandbox Mock Storage.
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'ElderCare Connect Warning: Supabase credentials (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing. Running in local mock Sandbox Mode.'
  );
}

export const supabase = createClient(supabaseUrl || 'https://placeholder-url.supabase.co', supabaseAnonKey || 'placeholder-key');
