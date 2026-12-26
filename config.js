/* ضع هنا بيانات مشروعك في Supabase:
   Supabase ← Project Settings ← API
   - Project URL         → SUPABASE_URL
   - anon / public key   → SUPABASE_ANON_KEY  (المفتاح العام فقط، لا تضع service_role أبداً) */
window.MTV_CONFIG = {
  APP_NAME: 'Creanas TV',
  // مفتاح Cloudflare Turnstile العام (site key). اتركه فارغاً لإيقاف التحقق «لست روبوتاً»
  TURNSTILE_SITE_KEY: '',
  // أقصى حجم للفيديو بالميغا. الخطة المجانية في Supabase لا تقبل أكثر من 50
  MAX_VIDEO_MB: 50,
  SUPABASE_URL: 'https://zctbyoftkqjhwbkdalpv.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjdGJ5b2Z0a3FqaHdia2RhbHB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MDU1NjQsImV4cCI6MjExMzE4MTU2NH0.TgKm9doeXcb4fIeNDNtn6KSpOiHNuYcCKRC2q7vn2Lw'
};
