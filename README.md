<p align="center">
    <img src="doc/demo/logo.png" width="96px" alt="Dovailo" />
    <h1 align="center">Dovailo</h1>
    <p align="center"><strong>轻盈如信鸽，迅捷如云端 —— 基于 Cloudflare 的一站式 Serverless 邮箱服务平台</strong></p>
    <p align="center">
        <a href="https://www.cloudflare.com/" target="_blank">
            <img src="https://img.shields.io/badge/Cloudflare-F38020?labelColor=F38020&amp;color=F38020&amp;logo=cloudflare&amp;logoColor=white" alt="Cloudflare" />
        </a>
        <a href="https://github.com/Dovailo/Dovailo/releases" target="_blank">
            <img src="https://img.shields.io/github/v/release/Dovailo/Dovailo?logo=github&amp;logoColor=white" alt="Releases" />
        </a>
        <a href="https://github.com/Dovailo/Dovailo/stargazers" target="_blank">
            <img src="https://img.shields.io/github/stars/Dovailo/Dovailo?logo=github&amp;color=2563EB" alt="Stars" />
        </a>
        <a href="https://github.com/Dovailo/Dovailo/blob/main/LICENSE" target="_blank">
            <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
        </a>
    </p>
    <p align="center">
        简体中文 | <a href="README-en.md">English</a> | <a href="README-ja.md">日本語</a>
    </p>
    <p align="center">
        <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo" target="_blank">
            <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
        </a>
    </p>
</p>

## 项目简介

**Dovailo** 取意自 **Dove（信鸽）** 与 **Mail（邮箱）** —— 希望每一封往来信件，都能如信鸽般轻盈、可靠、迅捷地跨越云端送达。

只需一个自有域名，即可像主流邮箱平台一样自由创建和管理多个邮箱地址。项目完全基于 **Cloudflare Workers** 生态构建，无需独立服务器即可低成本搭建属于自己的现代化响应式邮箱服务。

## 界面预览

| ![](/doc/demo/demo.jpg)  | ![](/doc/demo/demo1.jpg) |
|--------------------------|--------------------------|
| ![](/doc/demo/demo2.jpg) | ![](/doc/demo/demo3.jpg) |

## 核心特性

- **🕊️ Serverless 低成本部署**：原生运行于 Cloudflare Workers，无需购置和维护传统服务器，支持 GitHub Actions 一键部署
- **⚡ 实时收信与未读提醒**：基于 Durable Objects WebSocket 实时推送新邮件，收件箱与各子邮箱独立展示未读角标
- **📱 全端响应式与 Web App 推送**：自适应桌面端与移动端浏览器，支持 PWA 及 iOS 主屏幕 Web App 新邮件推送通知
- **📧 灵活的邮件收发**：集成 Cloudflare Email 与 Resend 发件通道，支持多域名、多邮箱与群发
- **📦 附件存储与管理**：支持收发邮件附件，通过 Cloudflare R2 对象存储安全保存与下载
- **🤖 AI 验证码识别**：内置 Cloudflare Workers AI，自动提取邮件中的验证码并在推送中直观呈现
- **🔔 多渠道转发推送**：收到新邮件后可自动转发至 Telegram 机器人或其他外部邮箱
- **🔑 通行密钥免密登录（Passkey）**：基于 Cloudflare Workers 原生 WebCrypto（ES256 / RS256）实现 WebAuthn 通行密钥，支持 Touch ID、Face ID、Windows Hello 等一键免密登录
- **🧠 内置 AI MCP 服务器**：原生提供标准 Streamable HTTP MCP 端点（`/api/mcp`），支持个人密钥管理与一键复制客户端配置，让 Cursor、Claude、Antigravity 等 AI 助手安全查收邮件、提取验证码与发信
- **🛡️ 完善的权限与管理**：内置管理员后台与 RBAC 细粒度权限控制，支持用户管理、全站邮件检索、邀请码与资源配额限制
- **📡 开放 API**：提供开放接口，支持批量创建用户与多条件邮件查询
- **📈 数据可视化**：集成 ECharts 统计面板，清晰呈现系统运行指标与用户/邮件增长趋势
- **🎨 高度个性化**：支持自定义站点名称、登录页 UI（左右双栏/居中布局、信鸽航迹/极光/极简背景动效、玻璃拟态/实体卡片与标语）、登录背景与透明度、个人头像自动裁剪压缩上传，以及浅色/深色/自动（跟随系统）主题切换，内置 Turnstile 人机验证防护

## 技术栈

| 类别 | 技术选型 |
| --- | --- |
| 运行平台 | [Cloudflare Workers](https://developers.cloudflare.com/workers/) & Durable Objects |
| 后端框架 | [Hono](https://hono.dev/) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| 前端框架 | [Vue 3](https://vuejs.org/) & [Element Plus](https://element-plus.org/) |
| 邮件通道 | [Cloudflare Email](https://developers.cloudflare.com/email-service/) / [Resend](https://resend.com/) |
| 数据与存储 | [Cloudflare D1](https://developers.cloudflare.com/d1/) · [Cloudflare KV](https://developers.cloudflare.com/kv/) · [Cloudflare R2](https://developers.cloudflare.com/r2/) |
| 智能能力 | [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) |

## 目录结构

```text
Dovailo
├── mail-worker                    # Cloudflare Worker 后端项目
│   ├── src
│   │   ├── api                    # API 接口层
│   │   ├── const                  # 项目常量
│   │   ├── dao                    # 数据访问层
│   │   ├── email                  # 邮件接收与解析处理
│   │   ├── entity                 # 数据库实体定义
│   │   ├── error                  # 自定义业务异常
│   │   ├── hono                   # Web 框架配置、拦截器与全局异常处理
│   │   ├── i18n                   # 国际化语言包
│   │   ├── init                   # 数据库与缓存初始化迁移
│   │   ├── model                  # 响应体数据封装
│   │   ├── push                   # Web Push / iOS 推送实现
│   │   ├── security               # 身份与权限认证
│   │   ├── service                # 业务服务层
│   │   ├── template               # 邮件与通知消息模板
│   │   ├── utils                  # 通用工具类
│   │   ├── websocket              # Durable Objects WebSocket 实时通信
│   │   └── index.js               # Worker 入口文件
│   ├── package.json               # 后端依赖配置
│   └── wrangler.toml              # Cloudflare Worker 配置
│
├── mail-vue                       # Vue 3 前端项目
│   ├── public                     # 静态资源、PWA 图标与 Push Service Worker
│   ├── src
│   │   ├── axios                  # Axios 请求封装
│   │   ├── components             # 公共组件
│   │   ├── echarts                # ECharts 图表配置
│   │   ├── i18n                   # 国际化语言包
│   │   ├── init                   # 前端启动初始化
│   │   ├── layout                 # 页面主体布局
│   │   ├── perm                   # 前端权限控制
│   │   ├── push                   # 浏览器 / Web App 推送订阅管理
│   │   ├── request                # API 请求模块
│   │   ├── router                 # 路由配置
│   │   ├── store                  # Pinia 状态管理
│   │   ├── utils                  # 工具函数
│   │   ├── views                  # 页面视图组件
│   │   ├── websocket              # WebSocket 客户端
│   │   ├── App.vue                # 根组件
│   │   ├── main.js                # 入口文件
│   │   └── style.css              # 全局样式
│   ├── package.json               # 前端依赖配置
│   └── .env.release               # 发布环境变量配置
```

## 快速开始

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo)

点击按钮后，Cloudflare 会自动 Fork 仓库并为你**自动创建并绑定 D1 数据库与 KV 命名空间**（无需手动创建 ID）。部署完成后，在 Cloudflare Worker 环境变量中填入 `domain`、`admin`、`jwt_secret`，访问 `https://<你的域名>/api/init/<jwt_secret>` 即可完成初始化。

> 也可以 Fork 本仓库并在 GitHub Actions 中配置 Cloudflare 基础 Secrets（`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`DOMAIN`、`ADMIN`、`JWT_SECRET`），通过 [`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml) **免手动绑定**自动创建并关联 KV、D1、R2（若账号未开通 R2 会自动降级为 KV 存储）并完成数据库初始化。
>
> 从原 `cloud-mail` 项目升级？请查看 **[无损迁移指南（doc/MIGRATION.md）](doc/MIGRATION.md)**。

## AI MCP 接入

登录后前往 **个人设置 → AI MCP 接入** 创建个人密钥，将以下配置粘贴到 Cursor、Claude Desktop、Antigravity 等支持 Streamable HTTP 的 MCP 客户端即可使用：

```json
{
  "mcpServers": {
    "dovailo": {
      "url": "https://<你的域名>/api/mcp",
      "headers": {
        "Authorization": "Bearer dvl_<你的密钥>"
      }
    }
  }
}
```

内置工具覆盖四大场景（按密钥只读/读写权限与用户 RBAC 权限动态下发并支持 7 天自动清理审计日志）：
- **邮件查询与读取**：`list_mailboxes`、`list_emails`、`get_email`、`get_latest_verification_code`，以及管理员全局检索 `admin_search_emails`、`admin_get_email`
- **发送、回复与删除**：`send_email`、`reply_email`、`mark_email_read`、`star_email`、`delete_email`、`restore_email`、`permanent_delete_email`、`admin_delete_email`
- **账户与管理查询**：`create_mailbox`、`delete_mailbox`、`get_my_profile`、`admin_list_users`、`admin_get_user_mailboxes`、`admin_list_roles`、`admin_list_reg_keys`、`admin_get_settings`
- **邮件统计分析**：`get_mailbox_stats`、`admin_get_analytics`

## 开源协议

本项目基于 [MIT](LICENSE) 协议开源。

## 反馈与交流

欢迎通过 [GitHub Issues](https://github.com/Dovailo/Dovailo/issues) 提交建议、反馈问题或参与贡献。
