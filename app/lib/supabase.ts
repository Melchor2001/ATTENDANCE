import { createClient } from '@supabase/supabase-js';

// Your URL from the Data API section
const supabaseUrl = 'https://jhauflottlygrlwmkfpu.supabase.co'; 

// Your Publishable key from the API Keys section
const supabaseAnonKey = 'sb_publishable_UyGoJ1U1AgvkcfqYTXTbHg_DqOfvUfa'; 

export const supabase = createClient(supabaseUrl, supabaseAnonKey);