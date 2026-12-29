import { createClient } from '@supabase/supabase-js'

// The project URL and publishable key are safe to be public: row level security protects the data.
const URL = import.meta.env.VITE_SUPABASE_URL || ''
const KEY = import.meta.env.VITE_SUPABASE_KEY || ''
export const supabase = URL && KEY ? createClient(URL, KEY) : null
