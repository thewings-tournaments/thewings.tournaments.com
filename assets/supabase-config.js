/* Public browser configuration.
   Project URL and publishable/anon key are designed for client-side use.
   Never put a Supabase service_role or secret key in this file.
*/
window.TW_SUPABASE_URL = "https://efgbrpmdcyonbzanbdkx.supabase.co";
window.TW_SUPABASE_ANON_KEY = "sb_publishable_bFuMstmNZaKyfmJUgz33vw_e_g9DzYA";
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
