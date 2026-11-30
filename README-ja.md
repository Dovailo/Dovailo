<p align="center">
    <img src="doc/demo/logo.png" width="96px" alt="Dovailo" />
    <h1 align="center">Dovailo</h1>
    <p align="center"><strong>伝書鳩のように軽やかに、クラウドのように俊敏に —— Cloudflare で動くオールインワン Serverless メールプラットフォーム</strong></p>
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
        <a href="README.md">简体中文</a> | <a href="README-en.md">English</a> | 日本語
    </p>
    <p align="center">
        <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo/tree/main/mail-worker" target="_blank">
            <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
        </a>
    </p>
</p>

## 概要

**Dovailo** は **Dove（伝書鳩）** と **Mail（メール）** を組み合わせた名前です。大切な一通一通のメッセージが、伝書鳩のように軽やかで確実にクラウドを越えて届く体験を目指しています。

独自ドメインが 1 つあれば、大手メールサービスのように複数のメールアドレスを自由に作成・管理できます。**Cloudflare Workers** エコシステム上で動作するため、専用サーバーを用意することなく低コストで自分だけのモダンなメールサービスを構築できます。

## スクリーンショット

| ![](/doc/demo/en/demo.jpg)  | ![](/doc/demo/en/demo1.jpg) |
|-----------------------------|-----------------------------|
| ![](/doc/demo/en/demo2.jpg) | ![](/doc/demo/en/demo3.jpg) |

## 主な機能

- **🕊️ Serverless・低コスト**: Cloudflare Workers 上でネイティブに動作し、サーバー管理不要。GitHub Actions による自動デプロイにも対応。
- **⚡ リアルタイム受信＆未読バッジ**: Durable Objects WebSocket により新着メールを即時反映し、受信トレイと各メールボックスの未読件数を表示。
- **📱 レスポンシブ UI＆Web App 通知**: デスクトップとモバイルに最適化され、PWA および iOS ホーム画面 Web アプリへの新着メールプッシュ通知に対応。
- **📧 柔軟なメール送信**: Cloudflare Email と Resend を統合し、マルチドメイン・マルチアドレスおよび一括送信をサポート。
- **📦 R2 添付ファイル対応**: Cloudflare R2 オブジェクトストレージを利用し、添付ファイルを安全に送受信・保存。
- **🤖 AI 認証コード認識**: Cloudflare Workers AI でメール内の認証コードを自動抽出し、通知にも分かりやすく表示。
- **🔔 マルチチャネル転送**: 受信メールを Telegram ボットや外部メールプロバイダーへ自動転送可能。
- **🔑 パスキーによるパスワードレスログイン**: Cloudflare Workers ネイティブ WebCrypto（ES256 / RS256）による WebAuthn パスキーに対応し、Touch ID・Face ID・Windows Hello などでワンタップログイン可能。
- **🧠 AI MCP サーバー内蔵**: 標準 Streamable HTTP MCP エンドポイント（`/api/mcp`）を搭載。個人用トークンを発行し、Cursor・Claude・Antigravity などの AI クライアントからメール閲覧・認証コード取得・送信が可能。
- **🛡️ 管理者コンソール＆RBAC**: ロールベースの権限管理により、ユーザー・全メール・招待コード・リソース上限を一元管理。
- **📡 オープン API**: API 経由でのユーザー一括作成や複数条件でのメール検索に対応。
- **📈 データ可視化**: ECharts ダッシュボードでシステム指標やユーザー・メール数の推移をグラフ表示。
- **🎨 パーソナライズ＆セキュリティ**: サイトタイトル、ログイン画面 UI（レイアウト・背景アニメーション・カードスタイル・キャッチコピー）、背景・透明度、自動圧縮アイコンアップロード、ライト／ダーク／自動（システム連動）テーマを自由にカスタマイズ可能。Turnstile CAPTCHA による不正登録対策を搭載。

## 技術スタック

| カテゴリ | 採用技術 |
| --- | --- |
| プラットフォーム | [Cloudflare Workers](https://developers.cloudflare.com/workers/) & Durable Objects |
| バックエンド | [Hono](https://hono.dev/) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| フロントエンド | [Vue 3](https://vuejs.org/) & [Element Plus](https://element-plus.org/) |
| メール送信 | [Cloudflare Email](https://developers.cloudflare.com/email-service/) / [Resend](https://resend.com/) |
| ストレージ＆キャッシュ | [Cloudflare D1](https://developers.cloudflare.com/d1/) · [Cloudflare KV](https://developers.cloudflare.com/kv/) · [Cloudflare R2](https://developers.cloudflare.com/r2/) |
| AI | [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) |

## プロジェクト構成

```text
Dovailo
├── mail-worker                    # Cloudflare Worker バックエンド
│   ├── src
│   │   ├── api                    # API エンドポイント
│   │   ├── const                  # 定数定義
│   │   ├── dao                    # データアクセス層
│   │   ├── email                  # 受信メール処理
│   │   ├── entity                 # データベースエンティティ
│   │   ├── error                  # カスタム例外
│   │   ├── hono                   # Web フレームワーク・ミドルウェア・例外処理
│   │   ├── i18n                   # 国際化
│   │   ├── init                   # DB・キャッシュ初期化
│   │   ├── model                  # レスポンスモデル
│   │   ├── push                   # Web Push / iOS プッシュ通知
│   │   ├── security               # 認証・認可
│   │   ├── service                # ビジネスロジック層
│   │   ├── template               # メッセージテンプレート
│   │   ├── utils                  # ユーティリティ関数
│   │   ├── websocket              # Durable Objects WebSocket ハブ
│   │   └── index.js               # エントリーポイント
│   ├── package.json               # 依存パッケージ
│   └── wrangler.toml              # Cloudflare Worker 設定
│
├── mail-vue                       # Vue 3 フロントエンド
│   ├── public                     # 静的ファイル・PWA アイコン・Push Service Worker
│   ├── src
│   │   ├── axios                  # Axios 設定
│   │   ├── components             # 共通コンポーネント
│   │   ├── echarts                # ECharts 設定
│   │   ├── i18n                   # 国際化
│   │   ├── init                   # 起動時初期化
│   │   ├── layout                 # メインレイアウト
│   │   ├── perm                   # 権限制御
│   │   ├── push                   # ブラウザ / Web App 通知購読
│   │   ├── request                # API リクエスト層
│   │   ├── router                 # ルーティング設定
│   │   ├── store                  # Pinia 状態管理
│   │   ├── utils                  # ユーティリティ
│   │   ├── views                  # ページコンポーネント
│   │   ├── websocket              # WebSocket クライアント
│   │   ├── App.vue                # ルートコンポーネント
│   │   ├── main.js                # エントリーポイント
│   │   └── style.css              # グローバルスタイル
│   ├── package.json               # 依存パッケージ
│   └── .env.release               # リリース環境設定
```

## クイックスタート

### 方法 1：Cloudflare Workers へワンクリックデプロイ（推奨）

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Dovailo/Dovailo/tree/main/mail-worker)

ボタンをクリックするだけで、Cloudflare がリポジトリを自動 Fork し、**D1 と KV を自動作成・バインド**します。デプロイ後、Worker の環境変数に `domain`・`admin`・`jwt_secret` を設定し、`https://<ドメイン>/api/init/<jwt_secret>` へアクセスすれば初期化完了です。

### 方法 2：ローカル CLI 自動デプロイ

```bash
# リポジトリをクローン
git clone https://github.com/Dovailo/Dovailo.git
cd Dovailo

# フロントエンドの依存関係をインストールしてビルド
cd mail-vue
pnpm install
pnpm run build

# バックエンド依存関係をインストールし、自動デプロイを実行（D1 / KV / R2 を自動作成・バインドし DB も自動初期化）
cd ../mail-worker
pnpm install
pnpm run deploy:auto
```

> リポジトリを Fork し、GitHub Actions に基本の Cloudflare Secrets（`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`DOMAIN`、`ADMIN`、`JWT_SECRET`）を設定するだけで、[`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml) が KV・D1・R2（未有効化時は自動で KV フォールバック）を自動作成・バインドし、DB 初期化まで一括完了します。
>
> 既存の `cloud-mail` から移行する場合は、**[移行ガイド（doc/MIGRATION.md）](doc/MIGRATION.md)** を参照してください。

## AI MCP 連携

ログイン後、**個人設定 → AI MCP** から個人用トークンを作成し、以下の JSON を Cursor・Claude Desktop・Antigravity などの Streamable HTTP 対応 MCP クライアントに貼り付けて利用できます：

```json
{
  "mcpServers": {
    "dovailo": {
      "url": "https://<ドメイン>/api/mcp",
      "headers": {
        "Authorization": "Bearer dvl_<トークン>"
      }
    }
  }
}
```

提供ツール：`list_mailboxes`、`create_mailbox`、`list_emails`、`get_email`、`get_latest_verification_code`、`mark_email_read`、`delete_email`、`send_email`。

## ライセンス

このプロジェクトは [MIT](LICENSE) ライセンスの下で公開されています。

## フィードバック

バグ報告や機能要望は [GitHub Issues](https://github.com/Dovailo/Dovailo/issues) よりお気軽にご連絡ください。
