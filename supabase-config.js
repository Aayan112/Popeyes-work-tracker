/* Supabase connection settings.
   Paste ONLY these two values from: Supabase Dashboard → Project Settings → API
     - Project URL
     - anon / publishable key   (safe to ship in the browser; Row Level Security protects the data)
   NEVER paste the service_role / secret key here. The app refuses to start if it detects one. */
window.WT_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT-REF.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR-ANON-PUBLIC-KEY'
};
