# DC 宇宙市民动态

一个可直接运行的、移动端优先的 DC 同人市民动态社区。

> 本站为非官方 DC 同人模拟社区，禁止以已知 DC 角色第一人称发言。

用户只能以**普通市民**或**机构公关**身份发动态。新注册账号默认处于 `pending`（待审核）状态，管理员在 Supabase 中手动将 `profiles.status` 改为 `approved` 后，用户刷新页面即可发帖。未登录用户可以浏览，但在发帖、点赞、评论时会跳转到登录页。

---

## 功能总览

- **朋友圈式动态流**：浅灰背景、白色圆角卡片、昵称、相对时间、板块标签、图片、点赞与评论。
- **无头像模式**：动态卡片、评论、导航栏、发帖弹窗和待审核页均不显示用户头像。
- **7 个内置板块**：哥谭、大都会、星城、中心城、海滨城、天堂岛、瞭望塔。
- **总动态流 `/feed`**：按 `created_at` 倒序展示所有板块，支持“加载更多”。
- **板块动态流 `/board/[slug]`**：专属头部、颜色标识、板块筛选与板块内动态。
- **双发帖入口**：
  - `/feed` 右下角 FAB → 板块默认为空，必须选择板块才能发布；
  - `/board/[slug]` 右下角 FAB → 自动预选当前板块，并显示“发布到：哥谭”提示，仍可改选。
- **注册审核制**：Supabase Auth 邮箱 + 密码；昵称黑名单；注册成功后自动登录，并直接进入 `/pending` 待审核页。
- **待审核隔离**：`/feed`、`/board/*` 由 middleware 与页面双重校验，未审核账号会被送到 `/pending`，且看不到发帖按钮。
- **机构公关徽章**：`profiles.role = 'pr'` 的账号，其动态卡片显示“机构公关”。
- **真实互动**：点赞、评论均写入 Supabase，RLS 与触发器校验审核状态和昵称，客户端无法伪造作者。
- **仅作者可删除**：自己的动态卡片右上角显示“···”菜单，二次确认后通过 Supabase 删除；他人的卡片不会出现该菜单，数据库 RLS 也会再次校验作者身份。
- **完整数据库脚本**：建表、索引、种子数据、RLS、列级权限、触发器、审核校验，见 [`supabase/schema.sql`](./supabase/schema.sql)。
- **移动端优先**：动态流最大宽度 680px，手机全宽；桌面居中。
- **全局声明**：所有页面页脚与登录页均显示非官方同人声明。

---

## 技术栈

- [Next.js 15 App Router](https://nextjs.org/) + React 19
- TypeScript（`strict`）
- Tailwind CSS 3
- Supabase Auth（邮箱密码）+ PostgreSQL
- `@supabase/ssr` 完成基于 Cookie 的服务端会话
- lucide-react 图标

---

## 目录结构

```text
dc-citizen-community/
├─ src/
│  ├─ app/
│  │  ├─ auth/page.tsx              # 登录 / 注册（含声明）
│  │  ├─ feed/page.tsx              # 总动态流
│  │  ├─ board/[slug]/page.tsx      # 板块动态流
│  │  ├─ pending/page.tsx           # 待审核提示页
│  │  ├─ layout.tsx                 # 全局导航 + 页脚
│  │  ├─ loading.tsx
│  │  ├─ error.tsx
│  │  ├─ not-found.tsx
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ auth/AuthForm.tsx          # 登录 / 注册表单、昵称校验
│  │  ├─ feed/FeedClient.tsx        # 动态流状态、分页、FAB、弹窗调度
│  │  ├─ feed/PostCard.tsx          # 动态卡片 + 作者删除菜单
│  │  ├─ feed/ComposeModal.tsx      # 发帖弹窗
│  │  ├─ feed/CommentsSheet.tsx     # 评论底部弹层
│  │  ├─ feed/DeletePostDialog.tsx  # 删除动态二次确认
│  │  ├─ SiteHeader.tsx             # 社区名 / 当前昵称 / 退出
│  │  ├─ SiteFooter.tsx             # 同人声明
│  │  ├─ BoardFilter.tsx            # 横向板块筛选
│  │  └─ ...
│  ├─ lib/
│  │  ├─ auth.ts                    # 服务端会话 + profile
│  │  ├─ feed-data.ts               # 动态查询、角色映射、分页
│  │  ├─ nickname.ts                # 前端昵称黑名单
│  │  ├─ supabase/client.ts         # 浏览器 Supabase client
│  │  ├─ supabase/server.ts         # 服务端 Supabase client
│  │  └─ ...
│  └─ middleware.ts                 # 会话刷新 + 待审核拦截
├─ supabase/schema.sql              # 完整数据库 SQL / RLS / 种子
├─ .env.local.example
├─ .npmrc                           # pnpm hoisted 布局（Windows 兼容）
├─ pnpm-workspace.yaml              # pnpm 11 的 nodeLinker 设置
└─ README.md
```

---

## 修改前端样式

样式基本都是 Tailwind 类名：

- 全局背景、字体、动画、FAB 定位：`src/app/globals.css`
- 颜色、圆角、阴影、动态流最大宽度：`tailwind.config.ts`
- 动态卡片：`src/components/feed/PostCard.tsx`
- 顶部导航：`src/components/SiteHeader.tsx`
- 发帖弹窗：`src/components/feed/ComposeModal.tsx`
- 评论区：`src/components/feed/CommentsSheet.tsx`
- 页面结构：`src/app/**/page.tsx`

板块颜色存在数据库 `public.boards.color`，不在 CSS 中；修改方式：

```sql
update public.boards set color = '#123456' where slug = 'gotham';
```

推荐工具：

- **VS Code** + Tailwind CSS IntelliSense 插件（类名补全）
- 浏览器 **F12 开发者工具**（临时试样式，确认后再写回源码）
- 安装 Prettier 插件格式化 TSX
- Cursor / GitHub Copilot 等 AI 编辑器可以辅助改样式，但务必检查改动范围

打开项目：

```powershell
cd "D:\AI Worker\dc-citizen-community"
code .
```

修改 `tailwind.config.ts` 后如果样式没有立即生效，重启开发服务器。

---

## 快速开始

### 1. 创建 Supabase 项目

1. 打开 [Supabase Dashboard](https://supabase.com/dashboard)，新建项目。
2. 等待数据库准备完成，进入 **SQL Editor**。
3. 复制 [`supabase/schema.sql`](./supabase/schema.sql) 的全部内容，粘贴并运行。

脚本会：

- 创建 `profiles`、`boards`、`posts`、`post_likes`、`comments`；
- 插入 7 个板块种子数据（固定 UUID）；
- 开启 RLS 并创建读写策略；
- 创建注册自动建档触发器；
- 创建审核校验、防伪造作者/昵称触发器；
- 对 `profiles` 使用列级权限，避免公开泄露 `status`；
- 创建审核与个人资料的 `security definer` 函数。

### 2. 关闭邮箱确认（自动登录前置条件）

当前注册逻辑是：注册成功后立即登录，并跳转到 `/pending` 待审核页。

Supabase 在开启邮箱确认时，不允许未验证邮箱的账号登录，因此需要：

1. 进入 **Authentication → Sign In / Providers → Email**（不同版本的 UI 路径可能略有差异：Authentication → Providers → Email）。
2. 关闭 **Confirm email**。
3. 保存。

关闭后，注册成功会立刻获得登录会话，页面自动进入 `/pending` 待审核页。

> 如果保持邮箱确认开启：注册虽然会创建账号，但自动登录会被 Supabase 拒绝，注册页会提示你先关闭 **Confirm email**。当前版本没有实现邮箱确认回调流程，因此不要把该选项作为自动登录方案。

同时建议确认：

- **Authentication → URL Configuration → Site URL** 为 `http://localhost:3000`；
- 本地或生产域名加入 **Redirect URLs**。

### 3. 配置环境变量

在项目根目录复制示例文件：

```bash
# macOS / Linux
cp .env.local.example .env.local

# Windows PowerShell
Copy-Item .env.local.example .env.local
```

填入 Supabase **Project Settings → API** 中的值：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

只需要 anon key。不要把 `service_role` key 放进前端环境变量。

### 4. 安装依赖并启动

要求 Node.js 20+，推荐 pnpm：

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:3000>。

其他脚本：

```bash
pnpm typecheck   # TypeScript 类型检查
pnpm build       # 生产构建
pnpm start       # 启动生产构建
```

> **Windows / pnpm 说明**：仓库通过 `pnpm-workspace.yaml` 的 `nodeLinker: hoisted`（并在 `.npmrc` 中重复声明）使用扁平依赖布局，避免 pnpm 的 junction 链接在部分 Windows + Next.js 组合下找不到 `styled-jsx` 等间接依赖。不要删除这两个文件。也可以直接使用 npm 安装（npm 的自然扁平布局同样可用）。

---

## 审核与角色管理

### 将用户改为已审核

推荐在 **Table Editor → profiles** 中操作：

1. 找到注册用户对应的行（`nickname` 为注册昵称）；
2. 将 `status` 从 `pending` 改为 `approved`；
3. 保存；
4. 用户刷新 `/pending` 或点“刷新审核状态”，即可进入 `/feed` 并发帖。

也可以用 SQL：

```sql
update public.profiles
set status = 'approved'
where nickname = '你的昵称';
```

拒绝审核：

```sql
update public.profiles set status = 'rejected' where nickname = '你的昵称';
```

### 将账号改为机构公关

```sql
update public.profiles
set role = 'pr'
where nickname = '机构昵称';
```

公关账号仍需 `status = 'approved'`。卡片上的“机构公关”徽章来自 `profiles.role`，刷新动态流即可看到。

### 早期账号补建档

如果先创建了 Auth 用户、后执行 SQL，trigger 不会回填历史用户。可执行：

```sql
insert into public.profiles (id, nickname, role, status)
select
  u.id,
  coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'nickname'), ''),
    '市民' || substr(replace(u.id::text, '-', ''), 1, 6)
  ),
  'citizen',
  'pending'
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
)
on conflict (id) do nothing;
```

### 清理测试动态与测试账号

> 以下操作会删除数据，只建议在测试项目中执行。不要删除 `boards` 中的 7 个板块。

**删除测试账号**：在 **Authentication → Users** 中删除对应账号，会级联清理其 `profiles`、`posts`、点赞和评论。也可以执行：

```sql
delete from auth.users
where email in ('test1@example.com', 'test2@example.com');
```

**只清空所有动态、保留账号**：

```sql
delete from public.posts;
```

点赞与评论会通过外键级联删除。删除当前登录账号后，需要重新登录。

---

## 数据库与权限设计

完整 SQL 在 [`supabase/schema.sql`](./supabase/schema.sql)。

### 表

| 表 | 用途 |
| --- | --- |
| `profiles` | 用户资料；`nickname`、`role`、`status` |
| `boards` | 7 个地区/机构板块 |
| `posts` | 市民动态；`board_id` 非空；`nickname` 由触发器写入 |
| `post_likes` | 点赞记录，主键 `(post_id, user_id)` |
| `comments` | 评论；昵称由触发器写入 |

### RLS / 权限要点

- `boards`：所有人可读。
- `posts`：
  - 所有人可读；
  - 只有登录且 `profiles.status = 'approved'` 的用户可以插入；
  - 插入策略额外校验 `board_id is not null`；
  - 更新、删除只允许作者本人。
- `profiles`：
  - 所有人可以读 `id`、`nickname`、`role`；
  - `status` 不开放给普通查询，只能通过 `get_my_profile()` 读取自己的完整资料；
  - 本人只能更新 `nickname`（列级 `UPDATE` 权限）；
  - 触发器进一步禁止普通用户自行修改 `role` / `status`；
  - 管理员通过 Table Editor / service role 可以正常审核。
- `post_likes` / `comments`：
  - 所有人可读；
  - 只有已审核用户可以写入；
  - 点赞/评论只能由本人删除。
- **触发器兜底**：即使用户绕过页面直接调用 REST API，`posts.author_id`、`posts.nickname`、评论昵称等也会被数据库强制改写为当前登录用户与资料昵称。
- **昵称黑名单**：前端数组 [`src/lib/nickname.ts`](./src/lib/nickname.ts) 提供即时拦截；数据库 `assert_nickname_allowed()` 提供同样规则的兜底校验。两边都包含蝙蝠侠、小丑、超人、卢瑟、罗宾、猫女、神奇女侠、海王、闪电侠、绿灯侠、钢骨、达克赛德、哈莉·奎茵、毒藤女、急冻人、稻草人、贝恩、企鹅人、谜语人、双面人、佐德、布莱尼亚克等角色名。
- **发帖校验**：前端在未选板块、正文为空或超过 500 字时禁用发布；数据库 `board_id not null`、内容长度 CHECK 和 RLS 再次校验。

### 板块种子

| 名称 | slug | 颜色 |
| --- | --- | --- |
| 哥谭 | `gotham` | `#4C5B6B` |
| 大都会 | `metropolis` | `#2563EB` |
| 星城 | `star-city` | `#15803D` |
| 中心城 | `central-city` | `#DC2626` |
| 海滨城 | `coast-city` | `#0891B2` |
| 天堂岛 | `themyscira` | `#B45309` |
| 瞭望塔 | `watchtower` | `#7C3AED` |

---

## 页面路由

| 路由 | 说明 |
| --- | --- |
| `/auth` | 登录和注册；支持 `?next=/feed`、`?mode=register` |
| `/feed` | 总动态流；右下角发帖 FAB；所有板块筛选 |
| `/board/[slug]` | 板块动态流；FAB 自动预选当前板块 |
| `/pending` | 待审核 / 被拒绝提示；不显示发帖入口 |
| `/` | 重定向至 `/feed` |

发帖和评论都使用弹窗/底部弹层，不强制独立路由。

---

## 交互与验收清单

可逐条验证：

- [x] 新用户通过邮箱、密码、昵称注册，注册成功后自动登录并进入 `/pending` 待审核页。
- [x] 待审核用户登录后进入 `/pending`，看不到动态流与发帖按钮。
- [x] 管理员把 `profiles.status` 改为 `approved` 后，用户刷新进入 `/feed`，可发帖。
- [x] 昵称“蝙蝠侠”在前端被拦截，提示“昵称不能使用已知角色名”；直接调用 API 也会被数据库触发器拦截。
- [x] 登录后在 `/feed` 右下角点 FAB，打开发帖弹窗；未选板块时发布按钮禁用并显示“请选择板块”。
- [x] 在 `/board/gotham` 点 FAB，自动选中“哥谭”，显示“发布到：哥谭”，可直接发布。
- [x] 发布成功后弹窗关闭，出现“已发布”toast，动态流刷新；动态同时出现在总流与所属板块。
- [x] 动态卡片显示昵称、板块标签、相对时间、正文、可选图片、点赞与评论数量。
- [x] 自己的卡片右上角显示仅作者可见的“···”菜单；二次确认后调用 Supabase 删除接口，动态从列表消失；他人的卡片没有删除菜单。
- [x] 未登录用户可浏览 `/feed` 与 `/board/*`；发帖、点赞、评论会跳转 `/auth?next=...`。
- [x] 所有页面移动端可用，桌面端动态流最大宽度 680px。
- [x] 登录页和所有页面页脚显示非官方同人声明。

### 手动测试建议

1. 注册 `city-watcher@example.com`，昵称 `东区夜班店员`；
2. 此时访问 `/feed` 会自动跳到 `/pending`；
3. 在 Table Editor 将 `profiles.status` 改为 `approved`；
4. 回到 `/pending` 点“刷新审核状态”；
5. 在 `/feed` 发一条不选板块的动态，确认按钮禁用；
6. 选择“哥谭”发布，确认 `/feed` 与 `/board/gotham` 都出现；
7. 在 `/board/gotham` 点 FAB，确认板块已预选为“哥谭”；
8. 用第二个未审核账号测试点赞、评论被拦截；
9. 将账号 `role` 改成 `pr`，刷新查看“机构公关”徽章；
10. 点击自己动态右上角“···”，确认删除后列表移除；用另一个账号查看，确认没有删除菜单。

---

## 常见问题

### 页面提示“尚未连接 Supabase”

`.env.local` 不存在或变量名错误。修改环境变量后需要重启 `pnpm dev`。`NEXT_PUBLIC_*` 变量在构建时注入。

### 动态流报 `relation "public.posts" does not exist`

数据库脚本没有执行成功，或连接到了另一个 Supabase 项目。在 SQL Editor 中完整运行 `supabase/schema.sql`，并核对项目 URL。

### 注册时报 “Database error saving new user”

通常是：

- 昵称已被占用（`profiles.nickname` 唯一且小写唯一）；
- 昵称触发了数据库黑名单；
- `profiles` 表或 trigger 没有创建成功。

换一个昵称并确认 SQL 已执行。

### 发帖时报 RLS / permission 错误

检查该账号的 `profiles.status` 是否为 `approved`。另外确认 `posts` 的 RLS 策略与列级 `INSERT` 权限已由脚本创建。

### 注册成功但没有自动登录 / 没有进入 `/pending`

如果 Supabase 的 **Confirm email** 仍处于开启状态，注册后 Supabase 不允许自动登录，页面会提示你先关闭 Confirm email。

处理方式：

1. Supabase → **Authentication → Providers → Email**
2. 关闭 **Confirm email**
3. 保存
4. 使用新的邮箱重新注册

也可以在 Supabase 后台手动确认该用户邮箱后，再让用户正常登录。

### 管理员改完 `approved`，用户仍停留在待审核页

让用户点“刷新审核状态”或整页刷新。middleware 会在下一次请求读取最新 profile；如果用户未登录，先登录。

### 评论/点赞按钮提示登录

访客浏览模式下这是预期行为。登录并审核通过后即可互动。

---

## 部署

以 Vercel 为例：

1. 把仓库推送到 GitHub 并导入 Vercel；
2. 在 Vercel 项目设置中添加 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`；
3. 在 Supabase **Authentication → URL Configuration** 中加入线上域名与 `https://your-domain.vercel.app/**` 作为 Redirect URL；
4. 重新部署。

图像 URL 仅支持外链图片，不涉及 Supabase Storage 上传，因此无需配置 Storage bucket。

---

## 说明

- 这是同人模拟产品，与 DC Comics、Warner Bros. Discovery 无官方关联。
- 严禁以蝙蝠侠、小丑、超人、莱克斯·卢瑟等已知 DC 角色第一人称发言。
- 图片 URL 仅存储链接，请遵守图片来源站点的版权与访问政策。
- 第一版不包含图片上传、举报、站内通知、管理员后台与密码找回，这些都可以在现有表结构和 RLS 基础上扩展。

---

**本站为非官方 DC 同人模拟社区，禁止以已知 DC 角色第一人称发言。**
