/* Public browser configuration.
   Project URL and publishable/anon key are designed for client-side use.
   Never put a Supabase service_role or secret key in this file.
*/
window.TW_SUPABASE_URL = "PASTE_SUPABASE_PROJECT_URL_HERE";
window.TW_SUPABASE_ANON_KEY = "PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE";
window.TW_MANAGER_EMAIL = "thewings.tournaments@gmail.com";

window.twGetSupabase = function () {
  if (window.__TW_SUPABASE_CLIENT) return window.__TW_SUPABASE_CLIENT;
  if (!window.supabase || typeof window.supabase.createClient !== "function") return null;
  var url = String(window.TW_SUPABASE_URL || "");
  var key = String(window.TW_SUPABASE_ANON_KEY || "");
  if (!/^https:\/\//.test(url) || !key || /PASTE_|YOUR_/i.test(url + key)) return null;
  window.__TW_SUPABASE_CLIENT = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    realtime: { params: { eventsPerSecond: 5 } }
  });
  return window.__TW_SUPABASE_CLIENT;
};
