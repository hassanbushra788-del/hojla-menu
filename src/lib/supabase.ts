import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://usplhescvrramdcivybo.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzcGxoZXNjdnJyYW1kY2l2eWJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwNDg0NTUsImV4cCI6MjExMzYyNDQ1NX0.ab0GrTO84JoBrjP0XajXE0xIGyZxjm1ZIoj4PPlnYjE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
