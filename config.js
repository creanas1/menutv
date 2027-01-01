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
  // الفيديوهات تُرفع إلى Cloudinary (مجاني، بدون بطاقة). فارغ = الرفع إلى Supabase
  CLOUDINARY_CLOUD: '',
  CLOUDINARY_PRESET: 'creanas_tv',
  // رابط خدمة الملفات على Cloudflare (R2). فارغ = الرفع إلى Supabase Storage
  MEDIA_URL: '',
  SUPABASE_URL: 'https://cmoenfiyncfzdmncutds.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtb2VuZml5bmNmemRtbmN1dGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MzAwOTEsImV4cCI6MjExNDIwNjA5MX0.Y1KsNPFH-1ZFCsiPJRzARIViZHDHKIoBVZ5j2KOzJO8'
};
