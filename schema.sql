-- =====================================================================
-- MenuTV — قاعدة البيانات
-- شغّل هذا الملف كاملاً مرة واحدة في: Supabase ← SQL Editor ← New query ← Run
-- يمكن إعادة تشغيله بأمان (لا يحذف البيانات الموجودة).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- الجداول ----------
create table if not exists public.restaurants (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null unique references auth.users(id) on delete cascade,
  name        text not null default 'مطعمي',
  currency    text not null default 'درهم',
  theme       text not null default 'night' check (theme in ('night','saffron','tomato')),
  ticker      text not null default '',
  qr_url      text not null default '',
  logo_url    text not null default '',
  ready_nums  text[] not null default '{}',
  ticker_cfg  jsonb not null default '{}',   -- شريط الرسائل: الرسائل والشكل والسرعة والألوان
  alert_text  text not null default '',
  alert_until timestamptz,
  rev         bigint not null default 1,
  created_at  timestamptz not null default now()
);

create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name          text not null,
  t_from        text,            -- 'HH:MM' أو فارغ = طول اليوم
  t_to          text,
  ord           int  not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id   uuid not null references public.categories(id) on delete cascade,
  name          text not null,
  description   text not null default '',
  price         numeric(10,2) not null default 0,
  featured      boolean not null default false,
  available     boolean not null default true,
  ord           int  not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.offers (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  title         text not null,
  note          text not null default '',
  price         numeric(10,2),
  old_price     numeric(10,2),
  image_url     text not null default '',
  duration      int  not null default 8 check (duration between 3 and 60),
  d_from        date,
  d_to          date,
  t_from        text,
  t_to          text,
  days          int[] not null default '{}',   -- 0=الأحد … 6=السبت، فارغ = كل الأيام
  active        boolean not null default true,
  ord           int  not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.pages (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name          text not null default 'صفحة',
  html          text not null default '' check (length(html) <= 3000000),
  file_url      text not null default '',     -- الصفحات الكبيرة تُحفظ كملف في التخزين
  size_bytes    int  not null default 0,
  ord           int  not null default 0,
  updated_at    timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

create table if not exists public.screens (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name          text not null default 'شاشة',
  layout        text not null default 'split',
  page_id       uuid references public.pages(id) on delete set null,
  playlist      jsonb not null default '[]',   -- [{kind, page_id, seconds}] للتناوب
  orientation   text not null default 'landscape',
  open_from     text,
  open_to       text,
  show_ticker   boolean not null default true,
  category_ids  uuid[] not null default '{}',
  token         uuid not null unique default gen_random_uuid(),  -- مفتاح التلفاز السري
  last_seen     timestamptz,
  ord           int  not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.pairings (
  code          text primary key,
  device_secret uuid not null,
  screen_id     uuid references public.screens(id) on delete cascade,
  created_at    timestamptz not null default now()
);

-- ترقية قاعدة موجودة من النسخة الأولى (لا تفعل شيئاً في التثبيت الجديد)
alter table public.restaurants add column if not exists alert_text text not null default '';
alter table public.restaurants add column if not exists alert_until timestamptz;
alter table public.offers  add column if not exists days int[] not null default '{}';
alter table public.restaurants add column if not exists status text not null default 'pending';
alter table public.restaurants drop constraint if exists restaurants_status_check;
alter table public.restaurants add constraint restaurants_status_check check (status in ('pending','active','suspended'));
alter table public.restaurants add column if not exists ticker_cfg jsonb not null default '{}';
alter table public.screens add column if not exists show_ticker boolean not null default true;
alter table public.pages   add column if not exists file_url text not null default '';
alter table public.pages   add column if not exists size_bytes int not null default 0;
alter table public.screens add column if not exists page_id uuid references public.pages(id) on delete set null;
alter table public.screens add column if not exists playlist jsonb not null default '[]';
alter table public.screens add column if not exists orientation text not null default 'landscape';
alter table public.screens add column if not exists open_from text;
alter table public.screens add column if not exists open_to text;
alter table public.screens drop constraint if exists screens_layout_check;
alter table public.screens drop constraint if exists screens_orientation_check;
alter table public.screens add constraint screens_orientation_check check (orientation in ('landscape','portrait','rot90','rot270'));
alter table public.screens add constraint screens_layout_check check (layout in ('menu','offers','split','ready','html'));

create index if not exists pages_rest_idx      on public.pages(restaurant_id);
create index if not exists categories_rest_idx on public.categories(restaurant_id);
create index if not exists items_rest_idx      on public.items(restaurant_id);
create index if not exists offers_rest_idx     on public.offers(restaurant_id);
create index if not exists screens_rest_idx    on public.screens(restaurant_id);

-- ---------- مطعم المستخدم الحالي ----------
create or replace function public.my_restaurant() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.restaurants where owner = auth.uid() limit 1
$$;

-- ---------- الحماية (كل مطعم يرى ويعدّل بياناته فقط) ----------
alter table public.restaurants enable row level security;
alter table public.categories  enable row level security;
alter table public.items       enable row level security;
alter table public.offers      enable row level security;
alter table public.screens     enable row level security;
alter table public.pages       enable row level security;
alter table public.pairings    enable row level security;   -- بدون سياسات: الوصول فقط عبر الدوال أسفله

drop policy if exists r_own on public.restaurants;
create policy r_own on public.restaurants for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['categories','items','offers','screens','pages'] loop
    execute format('drop policy if exists own on public.%I', t);
    execute format('create policy own on public.%I for all to authenticated using (restaurant_id = public.my_restaurant()) with check (restaurant_id = public.my_restaurant())', t);
  end loop;
end $$;

-- صلاحيات الوصول للجداول (مع الحماية أعلاه)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.restaurants, public.categories, public.items,
      public.offers, public.pages, public.screens to authenticated;
revoke all on public.pairings from anon, authenticated;

-- ---------- رقم النسخة: يزيد مع كل تغيير، والتلفاز يراقبه ----------
create or replace function public.bump_rev() returns trigger
language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  if tg_op = 'DELETE' then rid := old.restaurant_id; else rid := new.restaurant_id; end if;
  if tg_table_name = 'screens' and tg_op = 'UPDATE'
     and (to_jsonb(new) - 'last_seen') = (to_jsonb(old) - 'last_seen') then
    return null;  -- تحديث last_seen فقط لا يغيّر الشاشة
  end if;
  update public.restaurants set rev = rev + 1 where id = rid;
  return null;
end $$;

create or replace function public.rest_rev() returns trigger
language plpgsql as $$
begin
  if new.rev is not distinct from old.rev then new.rev := old.rev + 1; end if;
  return new;
end $$;

drop trigger if exists rest_rev on public.restaurants;
create trigger rest_rev before update on public.restaurants for each row execute function public.rest_rev();

do $$
declare t text;
begin
  foreach t in array array['categories','items','offers','screens','pages'] loop
    execute format('drop trigger if exists bump_rev on public.%I', t);
    execute format('create trigger bump_rev after insert or update or delete on public.%I for each row execute function public.bump_rev()', t);
  end loop;
end $$;

-- ---------- ربط التلفاز برمز من 6 أرقام ----------
-- 1) التلفاز يطلب رمزاً
create or replace function public.pair_create() returns json
language plpgsql security definer set search_path = public as $$
declare c text; s uuid := gen_random_uuid(); n int := 0;
begin
  delete from public.pairings where created_at < now() - interval '1 hour';
  loop
    c := (100000 + floor(random() * 900000))::int::text;
    begin
      insert into public.pairings(code, device_secret) values (c, s);
      exit;
    exception when unique_violation then
      n := n + 1; if n > 20 then raise exception 'no_code'; end if;
    end;
  end loop;
  return json_build_object('code', c, 'secret', s);
end $$;

-- 2) صاحب المطعم يكتب الرمز في لوحة التحكم
create or replace function public.pair_claim(p_code text, p_name text, p_layout text) returns uuid
language plpgsql security definer set search_path = public as $$
declare r uuid := public.my_restaurant(); sid uuid; o int;
begin
  if r is null then raise exception 'no_restaurant'; end if;
  perform 1 from public.pairings
    where code = p_code and screen_id is null and created_at > now() - interval '15 minutes'
    for update;
  if not found then raise exception 'invalid_code'; end if;
  select coalesce(max(ord) + 1, 0) into o from public.screens where restaurant_id = r;
  insert into public.screens(restaurant_id, name, layout, ord)
    values (r, coalesce(nullif(trim(p_name), ''), 'شاشة ' || (o + 1)), coalesce(nullif(p_layout, ''), 'split'), o)
    returning id into sid;
  update public.pairings set screen_id = sid where code = p_code;
  return sid;
end $$;

-- 3) التلفاز يسأل: هل رُبطت؟ (يرجع مفتاح الشاشة مرة واحدة)
create or replace function public.pair_status(p_code text, p_secret uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  select s.token into t
    from public.pairings p join public.screens s on s.id = p.screen_id
   where p.code = p_code and p.device_secret = p_secret;
  if t is not null then delete from public.pairings where code = p_code; end if;
  return t;
end $$;

-- ---------- ما يقرؤه التلفاز ----------
create or replace function public.tv_rev(p_token uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  update public.screens set last_seen = now()
   where token = p_token and (last_seen is null or last_seen < now() - interval '1 minute');
  select r.rev into v from public.screens s join public.restaurants r on r.id = s.restaurant_id where s.token = p_token;
  return v;  -- null = الشاشة حُذفت
end $$;

create or replace function public.tv_payload(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'now', now(),
    'restaurant', (select json_build_object('name', r.name, 'currency', r.currency, 'theme', r.theme, 'ticker', r.ticker,
                    'qr_url', r.qr_url, 'logo_url', r.logo_url, 'ready_nums', r.ready_nums, 'rev', r.rev, 'status', r.status,
                    'alert_text', r.alert_text, 'alert_until', r.alert_until, 'ticker_cfg', r.ticker_cfg)
                   from public.restaurants r where r.id = s.restaurant_id),
    'screen', json_build_object('id', s.id, 'name', s.name, 'layout', s.layout, 'category_ids', s.category_ids,
                    'page_id', s.page_id, 'playlist', s.playlist, 'orientation', s.orientation,
                    'open_from', s.open_from, 'open_to', s.open_to, 'show_ticker', s.show_ticker),
    'pages', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name, 'html', p.html, 'file_url', p.file_url, 'updated_at', p.updated_at))
        from public.pages p where p.restaurant_id = s.restaurant_id
         and (p.id = s.page_id or p.id::text in (select x->>'page_id' from jsonb_array_elements(s.playlist) x))), '[]'::json),
    'categories', coalesce((select json_agg(c order by c.ord) from
        (select id, name, t_from, t_to, ord from public.categories where restaurant_id = s.restaurant_id) c), '[]'::json),
    'items', coalesce((select json_agg(i order by i.ord) from
        (select id, category_id, name, description, price, featured, available, ord from public.items where restaurant_id = s.restaurant_id) i), '[]'::json),
    'offers', coalesce((select json_agg(o order by o.ord) from
        (select id, title, note, price, old_price, image_url, duration, d_from, d_to, t_from, t_to, days, active, ord from public.offers where restaurant_id = s.restaurant_id) o), '[]'::json)
  )
  from public.screens s where s.token = p_token
$$;

revoke all on function public.pair_create()                  from public;
revoke all on function public.pair_status(text, uuid)        from public;
revoke all on function public.pair_claim(text, text, text)   from public;
revoke all on function public.tv_rev(uuid)                   from public;
revoke all on function public.tv_payload(uuid)               from public;
grant execute on function public.pair_create()                to anon, authenticated;
grant execute on function public.pair_status(text, uuid)      to anon, authenticated;
grant execute on function public.tv_rev(uuid)                 to anon, authenticated;
grant execute on function public.tv_payload(uuid)             to anon, authenticated;
grant execute on function public.pair_claim(text, text, text) to authenticated;
grant execute on function public.my_restaurant()              to authenticated;

-- ---------- الصور (الشعار وصور العروض) ----------
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_read   on storage.objects;
drop policy if exists media_insert on storage.objects;
drop policy if exists media_update on storage.objects;
drop policy if exists media_delete on storage.objects;
create policy media_read on storage.objects for select using (bucket_id = 'media');
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = public.my_restaurant()::text);
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = public.my_restaurant()::text);
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = public.my_restaurant()::text);

-- =====================================================================
-- لوحة المدير: الموافقة على الحسابات، الإيقاف، الإعدادات العامة
-- =====================================================================

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create table if not exists public.app_settings (
  id          int primary key default 1 check (id = 1),
  pair_qr     boolean not null default true,    -- إظهار QR في شاشة الربط على التلفاز
  signup_open boolean not null default true     -- قبول تسجيلات جديدة (تبقى بانتظار الموافقة)
);
insert into public.app_settings(id) values (1) on conflict (id) do nothing;
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where user_id = auth.uid())
$$;

-- المطعم لا يعمل إلا إذا وافق المدير
create or replace function public.my_restaurant() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.restaurants where owner = auth.uid() and status = 'active' limit 1
$$;

-- صاحب المطعم لا يستطيع تغيير حالته بنفسه
create or replace function public.guard_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then new.status := 'pending';
    else new.status := old.status; end if;
  end if;
  if tg_op = 'INSERT' and auth.uid() is not null and not public.is_admin()
     and not (select signup_open from public.app_settings where id = 1) then
    raise exception 'signup_closed';
  end if;
  return new;
end $$;
drop trigger if exists guard_status on public.restaurants;
create trigger guard_status before insert or update on public.restaurants for each row execute function public.guard_status();

-- إعدادات عامة يقرؤها الجميع (صفحة الدخول والتلفاز)
create or replace function public.public_settings() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('pair_qr', pair_qr, 'signup_open', signup_open) from public.app_settings where id = 1
$$;

-- شاشة الربط تعرف هل تُظهر QR
create or replace function public.pair_create() returns json
language plpgsql security definer set search_path = public as $$
declare c text; s uuid := gen_random_uuid(); n int := 0;
begin
  delete from public.pairings where created_at < now() - interval '1 hour';
  loop
    c := (100000 + floor(random() * 900000))::int::text;
    begin
      insert into public.pairings(code, device_secret) values (c, s);
      exit;
    exception when unique_violation then
      n := n + 1; if n > 20 then raise exception 'no_code'; end if;
    end;
  end loop;
  return json_build_object('code', c, 'secret', s, 'show_qr', (select pair_qr from public.app_settings where id = 1));
end $$;

-- التلفاز: المطعم الموقوف لا يُعرض
create or replace function public.tv_status(p_token uuid) returns text
language sql stable security definer set search_path = public as $$
  select r.status from public.screens s join public.restaurants r on r.id = s.restaurant_id where s.token = p_token
$$;

-- ---------- دوال المدير ----------
create or replace function public.admin_list() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select u.id as user_id, u.email, u.created_at, u.last_sign_in_at,
           coalesce(u.raw_user_meta_data->>'restaurant_name', '') as wanted_name,
           r.id as restaurant_id, r.name, coalesce(r.status, 'pending') as status,
           (select count(*) from public.screens s where s.restaurant_id = r.id) as screens,
           (select count(*) from public.screens s where s.restaurant_id = r.id and s.last_seen > now() - interval '3 minutes') as online,
           (select count(*) from public.items i where i.restaurant_id = r.id) as items,
           exists(select 1 from public.admins a where a.user_id = u.id) as admin
      from auth.users u left join public.restaurants r on r.owner = u.id) x), '[]'::json);
end $$;

create or replace function public.admin_set_status(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_status not in ('pending','active','suspended') then raise exception 'bad_status'; end if;
  if not exists(select 1 from public.restaurants where owner = p_user) then
    insert into public.restaurants(owner, name, status)
      select p_user, coalesce(nullif(raw_user_meta_data->>'restaurant_name', ''), 'مطعمي'), p_status from auth.users where id = p_user;
  else
    update public.restaurants set status = p_status where owner = p_user;
  end if;
end $$;

create or replace function public.admin_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_user = auth.uid() then raise exception 'self'; end if;
  delete from auth.users where id = p_user;   -- يحذف المطعم وشاشاته وبياناته معه
end $$;

create or replace function public.admin_settings(p_pair_qr boolean, p_signup_open boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  update public.app_settings set pair_qr = p_pair_qr, signup_open = p_signup_open where id = 1;
end $$;

revoke all on function public.admin_list() from public;
revoke all on function public.admin_set_status(uuid, text) from public;
revoke all on function public.admin_delete_user(uuid) from public;
revoke all on function public.admin_settings(boolean, boolean) from public;
revoke all on function public.tv_status(uuid) from public;
grant execute on function public.admin_list() to authenticated;
grant execute on function public.admin_set_status(uuid, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.admin_settings(boolean, boolean) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.public_settings() to anon, authenticated;
grant execute on function public.tv_status(uuid) to anon, authenticated;
grant execute on function public.pair_create() to anon, authenticated;

-- =====================================================================
-- Creanas TV — الإصدار 4: الخصائص، الحدود، الاشتراك، الإعلان، لغة الشاشة
-- =====================================================================
alter table public.restaurants add column if not exists screen_lang text not null default 'ar';
alter table public.restaurants add column if not exists features jsonb not null default '{}';   -- تفعيل/إيقاف خاص بهذا الحساب
alter table public.restaurants add column if not exists max_screens int;                        -- فارغ = الحد العام
alter table public.restaurants add column if not exists expires_at timestamptz;                 -- فارغ = بدون انتهاء
alter table public.restaurants add column if not exists note text not null default '';         -- ملاحظة المدير
alter table public.app_settings add column if not exists features jsonb not null default '{}';  -- الخصائص لكل الحسابات
alter table public.app_settings add column if not exists announce text not null default '';    -- إعلان يظهر في كل لوحات التحكم
alter table public.app_settings add column if not exists default_max_screens int not null default 3;

create or replace function public.my_restaurant() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.restaurants
   where owner = auth.uid() and status = 'active' and (expires_at is null or expires_at > now()) limit 1
$$;

create or replace function public.guard_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending'; new.features := '{}'; new.max_screens := null; new.expires_at := null; new.note := '';
      if not (select signup_open from public.app_settings where id = 1) then raise exception 'signup_closed'; end if;
    else
      new.status := old.status; new.features := old.features; new.max_screens := old.max_screens;
      new.expires_at := old.expires_at; new.note := old.note;
    end if;
  end if;
  return new;
end $$;

create or replace function public.pair_claim(p_code text, p_name text, p_layout text) returns uuid
language plpgsql security definer set search_path = public as $$
declare r uuid := public.my_restaurant(); sid uuid; o int; lim int;
begin
  if r is null then raise exception 'no_restaurant'; end if;
  select coalesce(x.max_screens, s.default_max_screens) into lim from public.restaurants x, public.app_settings s where x.id = r and s.id = 1;
  if lim is not null and (select count(*) from public.screens where restaurant_id = r) >= lim then raise exception 'screen_limit'; end if;
  perform 1 from public.pairings
    where code = p_code and screen_id is null and created_at > now() - interval '15 minutes' for update;
  if not found then raise exception 'invalid_code'; end if;
  select coalesce(max(ord) + 1, 0) into o from public.screens where restaurant_id = r;
  insert into public.screens(restaurant_id, name, layout, ord)
    values (r, coalesce(nullif(trim(p_name), ''), 'Screen ' || (o + 1)), coalesce(nullif(p_layout, ''), 'split'), o)
    returning id into sid;
  update public.pairings set screen_id = sid where code = p_code;
  return sid;
end $$;

-- حماية إضافية: لا شاشة جديدة فوق الحد حتى بدون رمز
create or replace function public.guard_screens() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int;
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  select coalesce(x.max_screens, s.default_max_screens) into lim from public.restaurants x, public.app_settings s where x.id = new.restaurant_id and s.id = 1;
  if lim is not null and (select count(*) from public.screens where restaurant_id = new.restaurant_id) >= lim then raise exception 'screen_limit'; end if;
  return new;
end $$;
drop trigger if exists guard_screens on public.screens;
create trigger guard_screens before insert on public.screens for each row execute function public.guard_screens();

create or replace function public.public_settings() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('pair_qr', pair_qr, 'signup_open', signup_open, 'features', features, 'announce', announce,
                           'default_max_screens', default_max_screens)
    from public.app_settings where id = 1
$$;

create or replace function public.tv_payload(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'now', now(),
    'restaurant', (select json_build_object('name', r.name, 'currency', r.currency, 'theme', r.theme, 'ticker', r.ticker,
                    'qr_url', r.qr_url, 'logo_url', r.logo_url, 'ready_nums', r.ready_nums, 'rev', r.rev,
                    'status', case when r.expires_at is not null and r.expires_at <= now() then 'expired' else r.status end,
                    'screen_lang', r.screen_lang,
                    'features', (select a.features from public.app_settings a where a.id = 1) || r.features,
                    'alert_text', r.alert_text, 'alert_until', r.alert_until, 'ticker_cfg', r.ticker_cfg)
                   from public.restaurants r where r.id = s.restaurant_id),
    'screen', json_build_object('id', s.id, 'name', s.name, 'layout', s.layout, 'category_ids', s.category_ids,
                    'page_id', s.page_id, 'playlist', s.playlist, 'orientation', s.orientation,
                    'open_from', s.open_from, 'open_to', s.open_to, 'show_ticker', s.show_ticker),
    'pages', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name, 'html', p.html, 'file_url', p.file_url, 'updated_at', p.updated_at))
        from public.pages p where p.restaurant_id = s.restaurant_id
         and (p.id = s.page_id or p.id::text in (select x->>'page_id' from jsonb_array_elements(s.playlist) x))), '[]'::json),
    'categories', coalesce((select json_agg(c order by c.ord) from
        (select id, name, t_from, t_to, ord from public.categories where restaurant_id = s.restaurant_id) c), '[]'::json),
    'items', coalesce((select json_agg(i order by i.ord) from
        (select id, category_id, name, description, price, featured, available, ord from public.items where restaurant_id = s.restaurant_id) i), '[]'::json),
    'offers', coalesce((select json_agg(o order by o.ord) from
        (select id, title, note, price, old_price, image_url, duration, d_from, d_to, t_from, t_to, days, active, ord from public.offers where restaurant_id = s.restaurant_id) o), '[]'::json)
  )
  from public.screens s where s.token = p_token
$$;

create or replace function public.admin_list() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select u.id as user_id, u.email, u.created_at, u.last_sign_in_at,
           coalesce(u.raw_user_meta_data->>'restaurant_name', '') as wanted_name,
           r.id as restaurant_id, r.name, r.logo_url, coalesce(r.status, 'pending') as status,
           r.features, r.max_screens, r.expires_at, r.note,
           (select count(*) from public.screens s where s.restaurant_id = r.id) as screens,
           (select count(*) from public.screens s where s.restaurant_id = r.id and s.last_seen > now() - interval '3 minutes') as online,
           (select count(*) from public.items i where i.restaurant_id = r.id) as items,
           (select count(*) from public.offers o where o.restaurant_id = r.id) as offers,
           (select count(*) from public.pages p where p.restaurant_id = r.id) as pages,
           exists(select 1 from public.admins a where a.user_id = u.id) as admin
      from auth.users u left join public.restaurants r on r.owner = u.id) x), '[]'::json);
end $$;

-- تعديل حساب: الحالة، الحد، الانتهاء، الخصائص، الملاحظة
create or replace function public.admin_update_account(p_user uuid, p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if not exists(select 1 from public.restaurants where owner = p_user) then
    insert into public.restaurants(owner, name)
      select p_user, coalesce(nullif(raw_user_meta_data->>'restaurant_name', ''), 'Restaurant') from auth.users where id = p_user;
  end if;
  update public.restaurants set
    status      = coalesce(p->>'status', status),
    max_screens = case when p ? 'max_screens' then nullif(p->>'max_screens', '')::int else max_screens end,
    expires_at  = case when p ? 'expires_at' then nullif(p->>'expires_at', '')::timestamptz else expires_at end,
    features    = case when p ? 'features' then p->'features' else features end,
    note        = coalesce(p->>'note', note)
  where owner = p_user;
end $$;

create or replace function public.admin_make_admin(p_user uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_user = auth.uid() and not p_on then raise exception 'self'; end if;
  if p_on then insert into public.admins(user_id) values (p_user) on conflict do nothing;
  else delete from public.admins where user_id = p_user; end if;
end $$;

create or replace function public.admin_save_settings(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  update public.app_settings set
    pair_qr = coalesce((p->>'pair_qr')::boolean, pair_qr),
    signup_open = coalesce((p->>'signup_open')::boolean, signup_open),
    features = case when p ? 'features' then p->'features' else features end,
    announce = coalesce(p->>'announce', announce),
    default_max_screens = coalesce((p->>'default_max_screens')::int, default_max_screens)
  where id = 1;
end $$;

revoke all on function public.admin_update_account(uuid, jsonb) from public;
revoke all on function public.admin_make_admin(uuid, boolean) from public;
revoke all on function public.admin_save_settings(jsonb) from public;
grant execute on function public.admin_update_account(uuid, jsonb) to authenticated;
grant execute on function public.admin_make_admin(uuid, boolean) to authenticated;
grant execute on function public.admin_save_settings(jsonb) to authenticated;
grant execute on function public.public_settings() to anon, authenticated;

-- =====================================================================
-- Creanas TV — الإصدار 5: خلفية الشاشة (صور / فيديو)
-- =====================================================================
alter table public.restaurants add column if not exists bg_cfg jsonb not null default '{}';

create or replace function public.tv_payload(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'now', now(),
    'restaurant', (select json_build_object('name', r.name, 'currency', r.currency, 'theme', r.theme, 'ticker', r.ticker,
                    'qr_url', r.qr_url, 'logo_url', r.logo_url, 'ready_nums', r.ready_nums, 'rev', r.rev,
                    'status', case when r.expires_at is not null and r.expires_at <= now() then 'expired' else r.status end,
                    'screen_lang', r.screen_lang,
                    'features', (select a.features from public.app_settings a where a.id = 1) || r.features,
                    'alert_text', r.alert_text, 'alert_until', r.alert_until, 'ticker_cfg', r.ticker_cfg, 'bg_cfg', r.bg_cfg)
                   from public.restaurants r where r.id = s.restaurant_id),
    'screen', json_build_object('id', s.id, 'name', s.name, 'layout', s.layout, 'category_ids', s.category_ids,
                    'page_id', s.page_id, 'playlist', s.playlist, 'orientation', s.orientation,
                    'open_from', s.open_from, 'open_to', s.open_to, 'show_ticker', s.show_ticker),
    'pages', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name, 'html', p.html, 'file_url', p.file_url, 'updated_at', p.updated_at))
        from public.pages p where p.restaurant_id = s.restaurant_id
         and (p.id = s.page_id or p.id::text in (select x->>'page_id' from jsonb_array_elements(s.playlist) x))), '[]'::json),
    'categories', coalesce((select json_agg(c order by c.ord) from
        (select id, name, t_from, t_to, ord from public.categories where restaurant_id = s.restaurant_id) c), '[]'::json),
    'items', coalesce((select json_agg(i order by i.ord) from
        (select id, category_id, name, description, price, featured, available, ord from public.items where restaurant_id = s.restaurant_id) i), '[]'::json),
    'offers', coalesce((select json_agg(o order by o.ord) from
        (select id, title, note, price, old_price, image_url, duration, d_from, d_to, t_from, t_to, days, active, ord from public.offers where restaurant_id = s.restaurant_id) o), '[]'::json)
  )
  from public.screens s where s.token = p_token
$$;


-- =====================================================================
-- Creanas TV — الإصدار 6: رابط ثابت لعرض صفحة HTML (view.html#p=...)
-- =====================================================================
alter table public.pages add column if not exists share_token uuid not null default gen_random_uuid();
create unique index if not exists pages_share_token_idx on public.pages(share_token);

create or replace function public.page_public(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'name', p.name, 'html', p.html, 'file_url', p.file_url, 'updated_at', p.updated_at,
    'status', case when r.status <> 'active' then r.status
                   when r.expires_at is not null and r.expires_at <= now() then 'expired' else 'active' end,
    'html_on', coalesce((((select a.features from public.app_settings a where a.id = 1) || r.features)->>'html')::boolean, true))
  from public.pages p join public.restaurants r on r.id = p.restaurant_id
  where p.share_token = p_token
$$;
revoke all on function public.page_public(uuid) from public;
grant execute on function public.page_public(uuid) to anon, authenticated;

-- =====================================================================
-- Creanas TV — الإصدار 7: تقوية الأمان
-- =====================================================================
-- 1) المدير: أوامر المدير تحتاج التحقق بخطوتين (aal2)
create or replace function public.admin_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where user_id = auth.uid())
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where user_id = auth.uid())
     and coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2'
$$;
revoke all on function public.admin_member() from public;
grant execute on function public.admin_member() to authenticated;

-- 2) محاولات الربط: 10 محاولات كل 10 دقائق لكل حساب
create table if not exists public.pair_attempts(
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists pair_attempts_idx on public.pair_attempts(user_id, at);
alter table public.pair_attempts enable row level security;   -- لا سياسات = لا وصول مباشر

create or replace function public.pair_claim(p_code text, p_name text, p_layout text) returns uuid
language plpgsql security definer set search_path = public as $$
declare r uuid := public.my_restaurant(); sid uuid; o int; lim int;
begin
  if r is null then raise exception 'no_restaurant'; end if;
  delete from public.pair_attempts where at < now() - interval '1 day';
  if (select count(*) from public.pair_attempts where user_id = auth.uid() and at > now() - interval '10 minutes') >= 10 then
    raise exception 'too_many';
  end if;
  insert into public.pair_attempts(user_id) values (auth.uid());
  select coalesce(x.max_screens, s.default_max_screens) into lim from public.restaurants x, public.app_settings s where x.id = r and s.id = 1;
  if lim is not null and (select count(*) from public.screens where restaurant_id = r) >= lim then raise exception 'screen_limit'; end if;
  perform 1 from public.pairings
    where code = p_code and screen_id is null and created_at > now() - interval '15 minutes' for update;
  if not found then return null; end if;          -- رمز خاطئ: تُحسب المحاولة ولا يُلغى تسجيلها
  select coalesce(max(ord) + 1, 0) into o from public.screens where restaurant_id = r;
  insert into public.screens(restaurant_id, name, layout, ord)
    values (r, coalesce(nullif(trim(p_name), ''), 'Screen ' || (o + 1)), coalesce(nullif(p_layout, ''), 'split'), o)
    returning id into sid;
  update public.pairings set screen_id = sid where code = p_code;
  delete from public.pair_attempts where user_id = auth.uid();
  return sid;
end $$;

-- 3) مخزن الملفات: الأنواع المسموحة وحد 50 ميغا
update storage.buckets
   set file_size_limit = 52428800,
       allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','image/bmp',
                                  'video/mp4','video/webm',
                                  'audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/ogg','audio/webm','audio/aac','audio/mp4',
                                  'text/html']
 where id = 'media';

-- =====================================================================
-- Creanas TV — الإصدار 8: إشعار فوري للشاشات (Realtime) بدل السؤال كل 4 ثوانٍ
-- =====================================================================
create or replace function public.notify_screens() returns trigger
language plpgsql security definer set search_path = public as $$
declare s record;
begin
  if new.rev is distinct from old.rev then
    for s in select token from public.screens where restaurant_id = new.id loop
      begin
        perform realtime.send(jsonb_build_object('rev', new.rev), 'rev', 'tv-' || s.token::text, false);
      exception when others then null;   -- لا يوقف الحفظ إن تعذّر الإشعار
      end;
    end loop;
  end if;
  return null;
end $$;
drop trigger if exists notify_screens on public.restaurants;
create trigger notify_screens after update on public.restaurants for each row execute function public.notify_screens();

-- ---------- أول مدير ----------
-- بعد أن تنشئ حسابك في التطبيق، ضع بريدك هنا وشغّل السطرين:
-- insert into public.admins(user_id) select id from auth.users where email = 'YOUR@EMAIL.COM' on conflict do nothing;
-- update public.restaurants set status = 'active' where owner in (select user_id from public.admins);
