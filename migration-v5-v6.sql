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
