# ChillChat

Open-source web application (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Prisma/SQLite) for automating **Instagram comment-to-DM workflows** (posts & Reels) powered by the **official Meta Instagram API** — completely free and self-hosted.

### Features
- **Instant Private Replies** triggered by keyword matching (`Contains` or `Exact`, global or scoped to a specific `media_id`).
- **Official 24-Hour Messaging Window Funnel**: attach an interactive Quick Reply button to the first DM; once clicked, Instagram opens the 24h messaging window and ChillChat automatically delivers your follow-up message and link.
- **Anti-Spam Public Reply Rotation**: randomly picks from 3–5 public comment reply variants to boost engagement naturally.
- **Built-in Simulator**: test keyword matching, random public replies, and DM previews without hitting Meta.
- **Full Activity History & Strict Deduplication**: logs the latest 50 events (`private_reply`, `public_reply`, `followup_dm`) with unique `commentId` protection.
- **Protected Admin Dashboard**: secured with `ADMIN_PASSWORD` and a signed `HttpOnly` session cookie.

---

## Prerequisites

- **Node.js 20+** and **npm**
- An **Instagram Professional account** (Creator or Business — free to switch in the Instagram app)
- A free [Meta for Developers](https://developers.facebook.com/) account
- A local HTTPS tunnel tool to receive Meta webhooks locally: **Cloudflare Tunnel** (`cloudflared`, free, no account required) or **ngrok**

---

## 1. Local Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/chillchat.git
cd chillchat

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
```

Edit `.env` to set your local secrets (you will fill in the Meta credentials in Step 2):

```bash
# Generate a random SESSION_SECRET (32 bytes)
openssl rand -hex 32

# Generate a custom META_VERIFY_TOKEN (for the webhook handshake)
openssl rand -hex 24
```

Initialize the SQLite database and start the development server:

```bash
# 4. Push the Prisma schema to SQLite (prisma/dev.db) and generate Prisma Client
npx prisma db push

# 5. Start the local dev server
npm run dev
```

The app is now running locally:
- **Public landing page:** [http://localhost:3000](http://localhost:3000)
- **Admin login:** [http://localhost:3000/login](http://localhost:3000/login) *(password = `ADMIN_PASSWORD` in `.env`)*
- **Admin dashboard:** [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

---

## 2. Configure Meta for Developers

### Step A — Create your Meta App
1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps/) → **Create App**.
2. On the **Use cases** step, filter by **Content management** (or **All**) and select **Manage messaging & content on Instagram**, then finish creating the app.
3. In the left sidebar, go to **App Settings → Basic** and copy the **App Secret** into `META_APP_SECRET` in `.env`.

### Step B — Add your Instagram account as a Tester
1. In the left sidebar, open **App roles → Roles → Add People → Instagram Tester** and enter your Instagram `@username`.
2. Sign in to [instagram.com](https://www.instagram.com/) → **Settings → Website permissions → Apps and websites → Tester Invites** → click **Accept**.

### Step C — Generate your Access Token & get `IG_USER_ID`
1. In your Meta App Dashboard, go to **Use cases → Customize** (*Manage messaging & content on Instagram*).
2. Expand **2. Generate access tokens** → **Add account** → click **Generate token**.
   - *(If Meta asks for a website URL or Privacy Policy URL while in Development mode, you can temporarily use your Instagram profile URL `https://www.instagram.com/<your-handle>/`.)*
3. Add the values to `.env`:
   - **`IG_USER_ID`**: the numeric ID displayed under your `@username` (e.g., `178414...`).
   - **`META_PAGE_ACCESS_TOKEN`**: the generated access token.
   - *(ChillChat automatically routes to the right Graph API v21.0 host: `graph.instagram.com` for `IGAA...` Instagram Login tokens and `graph.facebook.com` for `EAA...` Page Access Tokens.)*
4. Save `.env` and **restart `npm run dev`**. The status badge in the top-left of `/dashboard` should now show **`Webhook OK`**.

---

## 3. Expose Localhost over HTTPS & Connect the Webhook

Meta requires a public HTTPS URL to deliver webhook events to your local machine.

### Option A — Cloudflare Tunnel (recommended, free, no account needed)
```bash
# macOS (Homebrew)
brew install cloudflared

# Start the tunnel (use 127.0.0.1 to avoid macOS IPv6 502 Bad Gateway errors)
cloudflared tunnel --url http://127.0.0.1:3000
```

### Option B — ngrok
```bash
ngrok http 3000
```

Copy the generated HTTPS URL (e.g., `https://xxxx-xxxx.trycloudflare.com`) and keep this terminal running.

### Verify & subscribe in Meta
1. In your Meta App Dashboard → **Use cases → Customize** → expand **3. Configure webhooks**.
2. Fill in:
   - **Callback URL:** `https://xxxx-xxxx.trycloudflare.com/api/webhook` *(make sure `/api/webhook` is included)*
   - **Verify token:** the exact value of `META_VERIFY_TOKEN` from your `.env`
3. Click **Verify and save** (`GET /api/webhook` automatically returns `200` with `hub.challenge`).
4. Under **Webhook fields**, toggle **Subscribe** on:
   - **`comments`**
   - **`messages`**
   - *(optional: `messaging_postbacks`)*
5. **Crucial step:** scroll back up to **2. Generate access tokens** and switch **Webhook subscription** next to your Instagram account to **Enabled**.

---

## 4. Mobile Instagram Setting

On your phone (logged into your Instagram Professional account), ensure connected tools can access messages:
- **Settings → Messages and story replies → Message controls → Connected tools → Allow access to messages** → **Enabled**.

---

## 5. How to Use ChillChat

Sign in at `http://localhost:3000/login` using your `ADMIN_PASSWORD` to access `/dashboard`.

### Creating a Keyword Rule
Click **`+ Nouvelle règle`** in the top bar and configure:
1. **Keyword & Match Mode** *(case-insensitive & trimmed)*:
   - **`Contains` (`Contient`)**: triggers whenever the comment includes the keyword (e.g., `"I want the GUIDE!"` matches `GUIDE`).
   - **`Exact`**: triggers only when the entire comment equals the keyword.
2. **Scope (`media_id`, optional)**:
   - Leave empty to match comments on **all posts & Reels**.
   - Enter a specific Instagram `media_id` to restrict the rule to a single post or Reel. You can list your recent posts' IDs via:
     ```bash
     curl "https://graph.instagram.com/v21.0/me/media?fields=id,caption,permalink&access_token=YOUR_TOKEN"
     ```
     *(Use `graph.facebook.com/v21.0/{IG_USER_ID}/media` if you use an `EAA...` Page Access Token.)*
3. **Message 1 — Private Reply** *(required, max 1,000 chars)*:
   - The first DM automatically sent in reply to the comment.
4. **24h Tunnel *(optional, recommended for links)***:
   - **Quick Reply button label** *(max 20 chars — Meta API limit, e.g. `Get the guide`)*: attached to Message 1.
   - **Follow-up message & URL**: sent automatically as soon as the user taps the button, which officially opens Instagram's 24-hour messaging window.
5. **Public Replies *(optional, anti-spam rotation)***:
   - Enter 3 to 5 variants (one per line), e.g.:
     ```text
     Sent to your DMs!
     Check your inbox!
     Just sent it over!
     ```
   - ChillChat randomly picks one variant and posts it as a public reply under the user's comment.

### Managing Rules, Simulator & Activity
- **Search, filter & toggle:** filter rules by keyword/message or status (*All*, *Active*, *Inactive*, *With 24h tunnel*), and pause/resume any rule instantly with its toggle switch.
- **Built-in Simulator (`Simuler`):** test any sample comment (and optional `media_id`) without calling Meta — previews the matched rule, Private Reply, Quick Reply button, 24h follow-up DM, and randomly selected public reply.
- **History (`Historique`), Publications & Stats:** track the latest 50 events (`Private Reply`, `Public Reply`, `24h Follow-up DM`) with statuses (`Envoyé`, `Ignoré`, `Erreur` + exact Meta error details), view rules grouped by post scope under **Publications**, and monitor counts under **Statistiques**.
- **Access token renewal:** Instagram Login tokens (`IGAA...`) are long-lived (~60 days). When a token expires, Meta returns an auth error in **Historique** — simply generate a fresh token in Meta Section 2, update `META_PAGE_ACCESS_TOKEN` in `.env`, and restart the app.

---

## 6. Test ChillChat Live

1. **Instant local test (no Meta call):** in `/dashboard`, create a keyword rule (e.g. `GUIDE`, mode `Contains`), then click **Simuler** in the top bar to test matching and previews.
2. **Live test on Instagram:**
   - Comment `guide` on one of your posts **from a second Instagram account** *(comments from your own `IG_USER_ID` are intentionally ignored to prevent loops)*.
   - *(While your Meta app is in Development mode, add that second account under **App roles → Roles → Instagram Testers** and accept the invite first.)*
   - Open the **Historique** tab in `/dashboard` to see the `Private Reply`, `Réponse publique`, and `DM suivi 24h` logs in real time.

---

## Environment Variables (`.env`)

| Variable | Description |
| --- | --- |
| `META_APP_SECRET` | Meta App Secret (used for HMAC SHA-256 `x-hub-signature-256` verification). |
| `META_VERIFY_TOKEN` | Custom secret token for the `GET /api/webhook` handshake. |
| `META_PAGE_ACCESS_TOKEN` | Instagram / Facebook Page Access Token (Graph API v21.0). |
| `IG_USER_ID` | Numeric ID of your Instagram Professional account. |
| `DATABASE_URL` | Prisma connection string (`"file:./dev.db"` for local SQLite). |
| `ADMIN_PASSWORD` | Admin password to unlock `/dashboard`. |
| `SESSION_SECRET` | Random secret (>= 32 chars) used to sign the `HttpOnly` session cookie. |

---

## Routes Overview

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | ChillChat landing page & demo video. |
| `/login` | Public | Admin login page. |
| `/dashboard` | Protected | Keyword rules, stats, simulator, and logs dashboard. |
| `GET /api/health` | Public | Healthcheck (`200 OK`). |
| `GET / POST /api/webhook` | Public | Meta webhook handshake + async HMAC event processor (`comments` & `messaging`). |
| `POST /api/auth/login` | Public | Constant-time password check (`timingSafeEqual`) + signed `HttpOnly` cookie. |
| `POST /api/auth/logout` | Public | Clears the admin session cookie. |
| `GET / POST /api/rules` | Protected | List and create `KeywordRule` records. |
| `GET / PATCH / DELETE /api/rules/[id]` | Protected | Fetch, edit, toggle, and delete a rule. |
| `GET /api/logs` | Protected | Latest 50 logs ordered by newest first. |
| `POST /api/simulate` | Protected | Local matching simulation without calling Meta. |

---

## Troubleshooting

- **`502 Bad Gateway` on `trycloudflare.com` (macOS):** restart `cloudflared` with `http://127.0.0.1:3000` instead of `http://localhost:3000`, and verify `npm run dev` is listening on port `3000`.
- **Meta webhook verification fails:**
  1. Make sure the Callback URL ends with **`/api/webhook`**.
  2. Open `https://<your-tunnel>.trycloudflare.com/api/health` in your browser — it should return `{"service":"chillchat","status":"ok",...}`.
  3. Restart `npm run dev` after editing `.env`.
- **No events appear in History:** double-check that **Webhook subscription** is **Enabled** in Meta Section 2, and that you are commenting from a **different** Instagram account than `IG_USER_ID`.
- **Buttons stop responding after running `npm run build` while `npm run dev` is active:** stop `npm run dev`, clear `.next`, and restart:
  ```bash
  rm -rf .next && npm run dev
  ```

---

## Production Deployment (24/7)

Quick `trycloudflare.com` URLs change every time `cloudflared` restarts. To run ChillChat 24/7 on a permanent HTTPS URL:
- **Railway / Render / VPS (SQLite):** attach a persistent volume (e.g., `DATABASE_URL="file:/data/chillchat.db"`), add your `.env` variables, and set `https://<your-domain>/api/webhook` once in Meta.
- **Vercel + PostgreSQL (Neon / Supabase):** switch `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`, set your PostgreSQL `DATABASE_URL`, and run `npx prisma db push`.
- To auto-reply to **any public follower** (not just app testers), submit `instagram_manage_comments` and `instagram_manage_messages` for **Meta App Review** and switch your app to **Live** mode.
# ChillChat
