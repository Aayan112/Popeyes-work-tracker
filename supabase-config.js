/* Supabase connection settings.
   Paste ONLY these two values from: Supabase Dashboard → Project Settings → API
     - Project URL
     - anon / publishable key   (safe to ship in the browser; Row Level Security protects the data)
   NEVER paste the service_role / secret key here. The app refuses to start if it detects one. */
window.WT_CONFIG = {
  SUPABASE_URL: 'https://hmitwnikjybohugehrjy.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_QbYvx5x-PVPQ1lU9daHTsA_9EgAXvC5'
};
