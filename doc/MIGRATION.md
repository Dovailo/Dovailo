# 从 Cloud Mail 迁移到 Dovailo 指南

本指南适用于已部署原项目 `cloud-mail`（或旧名 `Kite-Mail`）的用户，帮助你**无损保留全部历史邮件、用户、邮箱地址、角色权限与附件**，平滑升级至 **Dovailo**。

> **核心原则**：Dovailo 100% 兼容原有 Cloudflare D1、KV、R2 与 Email Routing 数据结构，所有新增表与字段均为**增量且幂等**，不会删除或覆盖你的任何既有数据。

---

## 一、迁移前准备（保留现有资源绑定）

为了避免部署时新建一套空的 Worker / D1 / KV 资源，请先确认你原有的 Cloudflare 资源信息：

1. **Worker 名称**（原项目默认 `cloud-mail`）
2. **D1 数据库 ID**（`D1_DATABASE_ID`）
3. **KV 命名空间 ID**（`KV_NAMESPACE_ID`）
4. **R2 存储桶名称**（`R2_BUCKET_NAME`，如已启用）
5. **原环境变量**：`DOMAIN`、`ADMIN`、`JWT_SECRET`、`CUSTOM_DOMAIN` 等

---

## 二、部署更新（二选一）

### 方式 A：通过 GitHub Actions 自动部署（推荐）

1. Fork 或将仓库远程同步至 [`Dovailo/Dovailo`](https://github.com/Dovailo/Dovailo)。
2. 在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中，确认已配置原有环境变量：
   - **关键**：如果原 Worker 名称为 `cloud-mail`，请务必设置 `NAME = cloud-mail`（Dovailo 默认值为 `dovailo`），或显式填写 `D1_DATABASE_ID` 与 `KV_NAMESPACE_ID`，以确保部署直接覆盖原 Worker 并复用原数据库。
3. 触发 `.github/workflows/deploy-cloudflare.yml` 工作流。工作流部署完成后会自动请求 `/api/init/${JWT_SECRET}` 完成数据库增量迁移。

### 方式 B：使用 Wrangler 本地/手动部署

1. 更新本地代码后，检查 `mail-worker/wrangler.toml`：
   - 将顶部的 `name` 保持为你原有的 Worker 名称（例如 `name = "cloud-mail"`），或复用你现有的 `d1_databases`、`kv_namespaces`、`r2_buckets` 绑定。
   - 确保保留 Durable Objects 配置（用于实时 WebSocket 推信）：
     ```toml
     [[durable_objects.bindings]]
     name = "ws"
     class_name = "MailHub"

     [[migrations]]
     tag = "v1"
     new_sqlite_classes = ["MailHub"]
     ```
2. 构建前端并部署 Worker：
   ```bash
   cd mail-vue && pnpm install && pnpm run build
   cd ../mail-worker && pnpm install && pnpm wrangler deploy
   ```

---

## 三、执行数据库增量迁移

部署完成后，在浏览器或终端访问一次初始化迁移接口（将 `<你的域名>` 与 `<你的JWT_SECRET>` 替换为实际值）：

```bash
curl "https://<你的域名>/api/init/<你的JWT_SECRET>"
```

返回 `success` 即表示迁移完成。该接口完全幂等，可安全重复执行。

### 本次新增的数据库变更一览

| 变更对象 | 类型 | 说明 |
| --- | --- | --- |
| `setting.login_ui` | 新增列 (`TEXT DEFAULT '{}'`) | 登录页 UI 个性化配置（布局、动效、卡片样式、左侧标语） |
| `user.avatar` | 新增列 (`TEXT DEFAULT ''`) | 用户个人头像存储 Key |
| `push_subscription` / `push_vapid` | 新增表 | 浏览器与 iOS 主屏幕 Web App 新邮件推送订阅及 VAPID 密钥 |
| `passkey` | 新增表 | WebAuthn 通行密钥凭证（Face ID / Touch ID / Windows Hello） |
| `mcp_token` | 新增表 | AI MCP 个人访问密钥（仅存储 SHA-256 哈希） |

> **零停机容错**：即便部署后暂时忘记调用 `/api/init/<JWT_SECRET>`，Dovailo 在首次访问推送通知、通行密钥、MCP、头像设置或保存系统设置时也会自动按需建表/补列，不影响正常收发邮件。但仍建议在升级后执行一次 `/api/init/<JWT_SECRET>` 以同步刷新 KV 设置缓存。

---

## 四、迁移后检查清单（可选）

1. **站点标题与登录页外观**：原数据库中已保存的 `title`（例如 `Cloud Mail`）不会被强制覆盖；如需启用新名称，请登录管理员账号进入 **系统设置 → 个性化设置** 修改「网站标题」并配置「登录页 UI」。
2. **Email Routing 检查**：确认 Cloudflare 控制台的 Email Routing 仍指向当前更新后的 Worker。
3. **体验新特性**：
   - 在 **个人设置** 中上传头像、开启「自动（跟随系统）」主题、添加 **通行密钥（Passkey）**、开启 **新邮件推送通知**。
   - 在 **个人设置 → AI MCP 接入** 创建个人密钥，将邮箱接入 Cursor / Claude / Antigravity 等 AI 客户端。
