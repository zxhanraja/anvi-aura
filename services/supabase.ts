
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sboybymcyglhdpqeudun.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNib3lieW1jeWdsaGRwcWV1ZHVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1Mjk3NDIsImV4cCI6MjA3OTEwNTc0Mn0.cI1FthZt5ei6peKxyLLUxeeJvgOVs0u8ZwFoeJXelgA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
