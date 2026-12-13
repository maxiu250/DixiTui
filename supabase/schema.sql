-- ============================================================
-- DC 宇宙市民动态社区 · Supabase 建表 / RLS / 种子数据
-- 在 Supabase Dashboard > SQL Editor 中整段运行一次即可。
-- 适用于全新项目；脚本可重复运行。
-- ============================================================

begin;

create extension if not exists pgcrypto;
grant usage on schema public to anon, authenticated;

-- ============================================================
-- 1. profiles
-- ============================================================
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nickname   text not null unique,
  role       text not null default 'citizen' check (role in ('citizen', 'pr')),
  status     text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  constraint profiles_nickname_length check (char_length(btrim(nickname)) between 2 and 20)
);

create unique index if not exists profiles_nickname_lower_key
  on public.profiles (lower(nickname));

comment on table public.profiles is '市民资料：role 为公民/机构公关，status 为审核状态';

-- ============================================================
-- 2. boards
-- ============================================================
create table if not exists public.boards (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  color      text not null default '#4C5B6B',
  sort_order integer not null default 0
);

comment on table public.boards is '地区/机构板块';

-- ============================================================
-- 3. posts
-- ============================================================
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  board_id   uuid not null references public.boards (id) on delete restrict,
  author_id  uuid not null references auth.users (id) on delete cascade,
  nickname   text not null,
  content    text not null,
  image_url  text,
  created_at timestamptz not null default now(),
  constraint posts_content_length check (char_length(btrim(content)) between 1 and 500),
  constraint posts_image_url_http check (
    image_url is null or image_url ~* '^https?://[^[:space:]]+$'
  )
);

comment on table public.posts is '市民动态；昵称与作者由数据库触发器写入，客户端不可伪造';

-- 点赞与评论（用于动态卡片的互动计数）
create table if not exists public.post_likes (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references auth.users (id) on delete cascade,
  nickname   text not null,
  content    text not null,
  created_at timestamptz not null default now(),
  constraint comments_content_length check (char_length(btrim(content)) between 1 and 240)
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_board_created_at_idx on public.posts (board_id, created_at desc);
create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists post_likes_user_idx on public.post_likes (user_id);
create index if not exists comments_post_created_at_idx on public.comments (post_id, created_at asc);

-- ============================================================
-- 4. 通用函数
-- ============================================================

-- 当前用户是否已通过审核（security definer 避免泄露 status 列给客户端）
create or replace function public.is_current_user_approved()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and status = 'approved'
  );
$$;

revoke all on function public.is_current_user_approved() from public;
grant execute on function public.is_current_user_approved() to authenticated;

-- 当前登录用户读取自己的完整资料（含 status / role）
create or replace function public.get_my_profile()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select to_jsonb(p)
  from public.profiles p
  where p.id = auth.uid();
$$;

revoke all on function public.get_my_profile() from public;
grant execute on function public.get_my_profile() to authenticated;

-- 昵称黑名单校验
create or replace function public.assert_nickname_allowed(p_nickname text)
returns void
language plpgsql
immutable
as $$
declare
  v_normalized text;
  v_reserved_name text;
  v_reserved_names text[] := array[
    -- 中文角色名 / 常用译名
    '蝙蝠侠', '布鲁斯韦恩', '小丑', '小丑女', '哈莉奎茵', '超人', '克拉克肯特',
    '莱克斯卢瑟', '卢瑟', '罗宾', '猫女', '神奇女侠', '海王', '闪电侠', '绿灯侠',
    '钢骨', '达克赛德', '毒藤女', '急冻人', '稻草人', '贝恩', '企鹅人', '谜语人',
    '双面人', '佐德', '布莱尼亚克', '蝙蝠女', '夜翼', '红头罩', '丧钟', '绿箭侠',
    '黑金丝雀', '火星猎人', '沙赞', '康斯坦丁',
    -- 英文角色名 / 别名（已去空格和标点后的形式）
    'batman', 'brucewayne', 'joker', 'harleyquinn', 'superman', 'clarkkent',
    'lexluthor', 'luthor', 'robin', 'catwoman', 'wonderwoman', 'aquaman',
    'theflash', 'flash', 'greenlantern', 'cyborg', 'darkseid', 'poisonivy',
    'mrfreeze', 'scarecrow', 'bane', 'penguin', 'riddler', 'twoface', 'generalzod',
    'brainiac', 'batgirl', 'nightwing', 'redhood', 'deathstroke', 'greenarrow',
    'blackcanary', 'martianmanhunter', 'shazam', 'constantine'
  ];
begin
  if p_nickname is null or char_length(btrim(p_nickname)) = 0 then
    raise exception '请输入昵称' using errcode = '22023';
  end if;

  v_normalized := regexp_replace(
    normalize(lower(btrim(p_nickname)), NFKC),
    '[[:space:][:punct:]·・。，、！？：；…—–-]',
    '',
    'g'
  );

  foreach v_reserved_name in array v_reserved_names loop
    if position(v_reserved_name in v_normalized) > 0 then
      raise exception '昵称不能使用已知角色名' using errcode = '22023';
    end if;
  end loop;
end;
$$;

-- profiles 写入校验：昵称、普通用户不可自行改 status/role
create or replace function public.validate_profile_write()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  new.nickname := btrim(new.nickname);
  perform public.assert_nickname_allowed(new.nickname);

  if tg_op = 'UPDATE'
     and auth.uid() is not null
     and auth.uid() = new.id
     and (
       new.role is distinct from old.role
       or new.status is distinct from old.status
       or new.created_at is distinct from old.created_at
     ) then
    raise exception '不能自行修改 role 或 status' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_validate_write on public.profiles;
create trigger profiles_validate_write
  before insert or update on public.profiles
  for each row execute function public.validate_profile_write();

-- 注册后自动建立待审核 profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_nickname text;
begin
  v_nickname := btrim(coalesce(new.raw_user_meta_data ->> 'nickname', ''));

  -- 兼容通过 Dashboard / 管理 API 创建、未提供昵称的账号
  if v_nickname = '' then
    v_nickname := '市民' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  insert into public.profiles (id, nickname, role, status)
  values (new.id, v_nickname, 'citizen', 'pending')
  on conflict (id) do nothing;

  return new;
exception
  when unique_violation then
    raise exception '昵称已被使用，请换一个昵称' using errcode = '23505';
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 动态写入：强制审核、作者与昵称，客户端无法伪造
create or replace function public.prepare_post_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_profile public.profiles%rowtype;
begin
  if auth.uid() is null then
    raise exception '请先登录' using errcode = '42501';
  end if;

  select * into v_profile
  from public.profiles
  where id = auth.uid();

  if not found or v_profile.status <> 'approved' then
    raise exception '账号待审核，暂时不能发布动态' using errcode = '42501';
  end if;

  if new.board_id is null then
    raise exception '请选择板块' using errcode = '23502';
  end if;

  new.author_id := auth.uid();
  new.nickname := v_profile.nickname;
  new.content := btrim(new.content);
  new.image_url := nullif(btrim(new.image_url), '');
  new.created_at := now();

  return new;
end;
$$;

drop trigger if exists posts_prepare_insert on public.posts;
create trigger posts_prepare_insert
  before insert on public.posts
  for each row execute function public.prepare_post_insert();

-- 点赞写入：强制当前用户
create or replace function public.prepare_like_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_current_user_approved() then
    raise exception '账号待审核，暂时不能点赞' using errcode = '42501';
  end if;

  new.user_id := auth.uid();
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists post_likes_prepare_insert on public.post_likes;
create trigger post_likes_prepare_insert
  before insert on public.post_likes
  for each row execute function public.prepare_like_insert();

-- 评论写入：强制审核、作者与昵称
create or replace function public.prepare_comment_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_profile public.profiles%rowtype;
begin
  select * into v_profile
  from public.profiles
  where id = auth.uid();

  if not found or v_profile.status <> 'approved' then
    raise exception '账号待审核，暂时不能评论' using errcode = '42501';
  end if;

  new.author_id := auth.uid();
  new.nickname := v_profile.nickname;
  new.content := btrim(new.content);
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists comments_prepare_insert on public.comments;
create trigger comments_prepare_insert
  before insert on public.comments
  for each row execute function public.prepare_comment_insert();

-- ============================================================
-- 5. 开启 RLS
-- ============================================================
alter table public.profiles enable row level security;
alter table public.boards enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;

-- profiles：公开可读昵称与角色；本人仅能改昵称
drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles_update_own_nickname" on public.profiles;
create policy "profiles_update_own_nickname"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- boards：所有人可读
drop policy if exists "boards_public_read" on public.boards;
create policy "boards_public_read"
  on public.boards for select
  to anon, authenticated
  using (true);

-- posts：所有人可读；仅已审核用户可插入；本人可更新/删除
drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read"
  on public.posts for select
  to anon, authenticated
  using (true);

drop policy if exists "posts_approved_insert" on public.posts;
create policy "posts_approved_insert"
  on public.posts for insert
  to authenticated
  with check (
    auth.uid() is not null
    and author_id = auth.uid()
    and board_id is not null
    and public.is_current_user_approved()
  );

drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own"
  on public.posts for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own"
  on public.posts for delete
  to authenticated
  using (auth.uid() = author_id);

-- post_likes：所有人可读；已审核用户可点赞；本人可取消
drop policy if exists "post_likes_public_read" on public.post_likes;
create policy "post_likes_public_read"
  on public.post_likes for select
  to anon, authenticated
  using (true);

drop policy if exists "post_likes_approved_insert" on public.post_likes;
create policy "post_likes_approved_insert"
  on public.post_likes for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.is_current_user_approved()
  );

drop policy if exists "post_likes_delete_own" on public.post_likes;
create policy "post_likes_delete_own"
  on public.post_likes for delete
  to authenticated
  using (user_id = auth.uid());

-- comments：所有人可读；已审核用户可评论；本人可删除
drop policy if exists "comments_public_read" on public.comments;
create policy "comments_public_read"
  on public.comments for select
  to anon, authenticated
  using (true);

drop policy if exists "comments_approved_insert" on public.comments;
create policy "comments_approved_insert"
  on public.comments for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and public.is_current_user_approved()
  );

drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own"
  on public.comments for delete
  to authenticated
  using (auth.uid() = author_id);

-- ============================================================
-- 6. 列级权限（关键：不把 status 暴露给普通查询）
-- ============================================================
revoke all on public.profiles from anon, authenticated;
grant select (id, nickname, role) on public.profiles to anon, authenticated;
grant update (nickname) on public.profiles to authenticated;

revoke all on public.boards from anon, authenticated;
grant select on public.boards to anon, authenticated;

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (board_id, content, image_url) on public.posts to authenticated;
grant update (board_id, content, image_url) on public.posts to authenticated;
grant delete on public.posts to authenticated;

revoke all on public.post_likes from anon, authenticated;
grant select on public.post_likes to anon, authenticated;
grant insert (post_id) on public.post_likes to authenticated;
grant delete on public.post_likes to authenticated;

revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert (post_id, content) on public.comments to authenticated;
grant delete on public.comments to authenticated;

-- ============================================================
-- 7. 板块种子数据（固定 ID，方便本地/线上复用）
-- ============================================================
insert into public.boards (id, slug, name, color, sort_order)
values
  ('11111111-1111-4111-8111-111111111111', 'gotham',         '哥谭',   '#4C5B6B', 1),
  ('22222222-2222-4222-8222-222222222222', 'metropolis',     '大都会', '#2563EB', 2),
  ('33333333-3333-4333-8333-333333333333', 'star-city',      '星城',   '#15803D', 3),
  ('44444444-4444-4444-8444-444444444444', 'central-city',   '中心城', '#DC2626', 4),
  ('55555555-5555-4555-8555-555555555555', 'coast-city',     '海滨城', '#0891B2', 5),
  ('66666666-6666-4666-8666-666666666666', 'themyscira',     '天堂岛', '#B45309', 6),
  ('77777777-7777-4777-8777-777777777777', 'watchtower',     '瞭望塔', '#7C3AED', 7)
on conflict (slug) do update
set
  name = excluded.name,
  color = excluded.color,
  sort_order = excluded.sort_order;

commit;

-- 让 PostgREST 立即感知新表/函数
notify pgrst, 'reload schema';

-- ============================================================
-- 可选：首次体验时创建一条示例动态（需有已审核用户）
-- 不建议在生产环境执行。可从网页发布，无需手工插入。
-- ============================================================
