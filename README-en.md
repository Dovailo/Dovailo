<p align="center">
    <img src="doc/demo/logo.png" width="96px" alt="Dovailo" />
    <h1 align="center">Dovailo</h1>
    <p align="center"><strong>Swift as a carrier dove, light as the cloud — an all-in-one Serverless email platform powered by Cloudflare</strong></p>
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
        <a href="README.md">简体中文</a> | English | <a href="README-ja.md">日本語</a>
    </p>
    <p align="center">
        <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo/tree/main/mail-worker" target="_blank">
            <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
        </a>
    </p>
</p>

## About

**Dovailo** blends **Dove** (carrier pigeon) and **Mail** — built with the vision that every message should glide across the cloud swiftly, reliably, and effortlessly.

With just a single custom domain, you can create and manage multiple email addresses like a full-featured mail provider. Powered entirely by the **Cloudflare Workers** ecosystem, Dovailo lets you run a modern, responsive email service with minimal cost and zero servers to maintain.

## Showcase

| ![](/doc/demo/en/demo.jpg)  | ![](/doc/demo/en/demo1.jpg) |
|-----------------------------|-----------------------------|
| ![](/doc/demo/en/demo2.jpg) | ![](/doc/demo/en/demo3.jpg) |

## Features

- **🕊️ Serverless & Low-Cost**: Runs natively on Cloudflare Workers with no dedicated server required; supports automated deployment via GitHub Actions.
- **⚡ Real-Time Inbox & Unread Badges**: Instant email delivery over Durable Objects WebSockets, with per-mailbox and total unread counts.
- **📱 Responsive UI & Web App Push**: Adapts seamlessly to desktop and mobile browsers, with PWA support and new-email push notifications in browsers and the iOS Home Screen Web App.
- **📧 Flexible Email Sending**: Integrated with Cloudflare Email and Resend, supporting multiple domains, aliases, and batch sending.
- **📦 Attachments via R2**: Send and receive email attachments backed by Cloudflare R2 object storage.
- **🤖 AI Verification Code Extraction**: Powered by Cloudflare Workers AI to automatically detect verification codes and surface them in notifications.
- **🔔 Multi-Channel Forwarding**: Automatically forward incoming mail to Telegram bots or external email providers.
- **🔑 Passwordless Passkey Login**: Native WebAuthn / Passkey support powered by Cloudflare Workers WebCrypto (ES256 & RS256) for Touch ID, Face ID, Windows Hello, and hardware security keys.
- **🧠 Built-in AI MCP Server**: Standard Streamable HTTP MCP endpoint (`/api/mcp`) with per-user Bearer tokens and 1-click client JSON config for Cursor, Claude, and Antigravity to list/read emails, extract verification codes, and send mail.
- **🛡️ Admin Console & RBAC**: Manage users, mailboxes, invite keys, and all emails with role-based access control and resource quotas.
- **📡 Open API**: Create users in batches and query emails with flexible filters via REST API.
- **📈 Data Visualization**: Built-in ECharts dashboard for system metrics and user/email growth trends.
- **🎨 Personalization & Security**: Customize site title, Login Page UI (split/centered layout, dove-flight/aurora/minimal animation, glass/solid card, custom tagline), background & opacity, auto-compressed circular user avatars, and Light / Dark / Auto (system) themes, protected by Cloudflare Turnstile CAPTCHA.

## Tech Stack

| Category | Technology |
| --- | --- |
| Platform | [Cloudflare Workers](https://developers.cloudflare.com/workers/) & Durable Objects |
| Backend Framework | [Hono](https://hono.dev/) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| Frontend | [Vue 3](https://vuejs.org/) & [Element Plus](https://element-plus.org/) |
| Email Delivery | [Cloudflare Email](https://developers.cloudflare.com/email-service/) / [Resend](https://resend.com/) |
| Storage & Cache | [Cloudflare D1](https://developers.cloudflare.com/d1/) · [Cloudflare KV](https://developers.cloudflare.com/kv/) · [Cloudflare R2](https://developers.cloudflare.com/r2/) |
| AI | [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) |

## Project Structure

```text
Dovailo
├── mail-worker                    # Cloudflare Worker backend
│   ├── src
│   │   ├── api                    # API endpoints
│   │   ├── const                  # Constants
│   │   ├── dao                    # Data access layer
│   │   ├── email                  # Inbound email processing
│   │   ├── entity                 # Database entities
│   │   ├── error                  # Custom exceptions
│   │   ├── hono                   # Web framework, middleware & error handling
│   │   ├── i18n                   # Internationalization
│   │   ├── init                   # Database & cache initialization
│   │   ├── model                  # Response models
│   │   ├── push                   # Web Push / iOS notifications
│   │   ├── security               # Authentication & authorization
│   │   ├── service                # Business logic layer
│   │   ├── template               # Message & email templates
│   │   ├── utils                  # Utility functions
│   │   ├── websocket              # Durable Objects WebSocket hub
│   │   └── index.js               # Worker entry point
│   ├── package.json               # Backend dependencies
│   └── wrangler.toml              # Cloudflare Worker configuration
│
├── mail-vue                       # Vue 3 frontend
│   ├── public                     # Static assets, PWA icons & push service worker
│   ├── src
│   │   ├── axios                  # Axios HTTP client
│   │   ├── components             # Reusable UI components
│   │   ├── echarts                # ECharts integration
│   │   ├── i18n                   # Internationalization
│   │   ├── init                   # App bootstrap
│   │   ├── layout                 # Main layout components
│   │   ├── perm                   # Permission directives & helpers
│   │   ├── push                   # Browser / Web App push subscription
│   │   ├── request                # API request modules
│   │   ├── router                 # Vue Router configuration
│   │   ├── store                  # Pinia stores
│   │   ├── utils                  # Utilities
│   │   ├── views                  # Page views
│   │   ├── websocket              # WebSocket client
│   │   ├── App.vue                # Root component
│   │   ├── main.js                # Entry point
│   │   └── style.css              # Global styles
│   ├── package.json               # Frontend dependencies
│   └── .env.release               # Release environment config
```

## Quick Start

### Option 1: One-Click Deploy to Cloudflare Workers (Recommended)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo/tree/main/mail-worker)

Cloudflare will automatically fork the repository and **auto-provision & bind D1 and KV** for you without manual ID setup. After deployment, set `domain`, `admin`, and `jwt_secret` in your Worker environment variables and open `https://<your-domain>/api/init/<jwt_secret>` to initialize the database.

### Option 2: Local CLI Auto-Deploy

```bash
# Clone the repository
git clone https://github.com/Dovailo/Dovailo.git
cd Dovailo

# Install dependencies and build the frontend
cd mail-vue
pnpm install
pnpm run build

# Install backend dependencies & auto-deploy (automatically provisions & binds D1 / KV / R2 and initializes DB)
cd ../mail-worker
pnpm install
pnpm run deploy:auto
```

> You can also fork this repository and configure the basic Cloudflare Secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `DOMAIN`, `ADMIN`, `JWT_SECRET`) in GitHub Actions — [`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml) will automatically provision and bind KV, D1, and R2 (falling back gracefully to KV if R2 is not enabled) and run database initialization without manual binding.
>
> Upgrading from `cloud-mail`? See the **[Migration Guide (doc/MIGRATION.md)](doc/MIGRATION.md)** for zero-data-loss database and Wrangler migration steps.

## AI MCP Integration

Sign in and go to **Settings → AI MCP Server** to generate a personal Bearer token, then paste the configuration into Cursor, Claude Desktop, Antigravity, or any Streamable HTTP MCP client:

```json
{
  "mcpServers": {
    "dovailo": {
      "url": "https://<your-domain>/api/mcp",
      "headers": {
        "Authorization": "Bearer dvl_<your-token>"
      }
    }
  }
}
```

Available MCP tools: `list_mailboxes`, `create_mailbox`, `list_emails`, `get_email`, `get_latest_verification_code`, `mark_email_read`, `delete_email`, `send_email`.

## License

This project is licensed under the [MIT](LICENSE) License.

## Community & Feedback

Feel free to open an issue or pull request on [GitHub](https://github.com/Dovailo/Dovailo/issues).
