# Lab Dashboard (`lab-dashboard`)

研究室の出退勤・滞在時間・作業メモを日々記録し、連続登校ストリークや年間ヒートマップとして可視化する Web ダッシュボードです。

Next.js（App Router / Server Actions）＋ Prisma ＋ PostgreSQL で構成されており、打刻データはそのまま PostgreSQL に蓄積されるため、[`obsidian-bridge`](https://github.com/luukmir/obsidian-bridge) と連携して Obsidian のデイリーノートへ自動反映することもできます。

---

## 主な機能

- **ワンクリック出退勤打刻＆作業メモ（Server Actions）**
  - 出勤時・退勤時に任意の作業メモを添えて打刻でき、滞在時間（分）を自動算出して保存します。
  - 在室中は「本日の滞在時間」および累計滞在時間に現在の経過時間がリアルタイム反映されます。
- **祝日対応の平日連続ストリーク計算**
  - [`@liha-labs/holiday`](https://www.npmjs.com/package/@liha-labs/holiday) を用いて日本の祝日と土日を自動スキップし、平日ベースの連続登校日数を算出します。
- **登校ヒートマップ（GitHub コントリビューション風）**
  - `react-calendar-heatmap` により、1 日ごとの滞在時間に応じた 5 段階（0 時間〜9 時間以上）のヒートマップを描画します。
- **打刻ログの閲覧・編集・削除**
  - 過去の打刻履歴を一覧テーブルで確認でき、打刻漏れや時刻修正、長文メモの折りたたみ展開・削除に対応しています。
- **UI / UX**
  - ライト／ダークモード切替（`next-themes`）、打刻時のコンフェッティ演出（`canvas-confetti`）、Tailwind CSS v4 によるレスポンシブデザイン。

---

## システム構成

```mermaid
flowchart LR
    UI["ブラウザ UI<br/>(CheckInCard / Heatmap / LogTable)"] <-->|"Server Actions & RSC"| NEXT["Next.js 16 App Router<br/>(actions.ts / streak.ts)"]
    NEXT <-->|"Prisma ORM"| PG["PostgreSQL<br/>(Attendance テーブル)"]
    PG -.->|"日次自動同期"| OB["obsidian-bridge<br/>(Obsidian デイリーノート)"]
```

---

## 技術スタック

| レイヤー | 採用技術 |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router / Server Actions), React 19, TypeScript |
| **Styling / UI** | Tailwind CSS v4, Lucide React, `next-themes`, `react-calendar-heatmap`, `canvas-confetti` |
| **Database / ORM** | PostgreSQL, Prisma 5 (`@prisma/client`) |
| **Date / Holiday** | `date-fns`, `@liha-labs/holiday` |

---

## データモデル（`prisma/schema.prisma`）

| カラム | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | `String` (`cuid`) | 主キー |
| `date` | `DateTime` (`@db.Date`, unique) | 対象日 |
| `checkInAt` / `checkOutAt` | `DateTime?` | 出勤・退勤タイムスタンプ |
| `checkInNote` / `checkOutNote` | `String?` | 出勤・退勤時の作業メモ |
| `stayMinutes` | `Int` | 滞在時間（分） |

---

## ディレクトリ構成

```text
lab-dashboard/
├── app/
│   ├── page.tsx                 # メインダッシュボード (Server Component)
│   ├── actions.ts               # 出退勤・編集・削除の Server Actions
│   └── layout.tsx / globals.css
├── components/
│   ├── CheckInCard.tsx          # 出退勤打刻・メモ入力カード
│   ├── AttendanceHeatmap.tsx    # 滞在時間ヒートマップ
│   ├── AttendanceLogTable.tsx   # 打刻ログ一覧テーブル
│   ├── AttendanceLogActions.tsx # ログ編集・削除アクション
│   ├── ExpandableNote.tsx       # 長文メモ展開コンポーネント
│   └── ThemeProvider.tsx / ThemeToggle.tsx
├── lib/
│   ├── prisma.ts                # Prisma Client シングルトン
│   └── streak.ts                # 土日・祝日スキップ対応ストリーク算出
└── prisma/
    ├── schema.prisma            # Attendance スキーマ定義
    └── migrations/              # Prisma マイグレーション
```

---

## セットアップ & 起動方法

### 1. 環境変数の設定

PostgreSQL データベースを用意し、リポジトリルートに `.env` を作成します。

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/lab_dashboard?schema=public"
```

### 2. 依存パッケージ導入 & マイグレーション

```bash
npm install
npx prisma migrate deploy
```

### 3. 起動

```bash
# 開発サーバ（デフォルト: http://localhost:3005）
npm run dev

# 本番ビルド＆起動（デフォルト: http://localhost:3002）
npm run build
npm start
```

※ ログイン認証を持たない個人／ローカルネットワーク向けツールのため、インターネットへ直接公開せず、LAN または Tailscale 経由での利用を前提としています。

---

## ライセンス

[MIT License](LICENSE)
