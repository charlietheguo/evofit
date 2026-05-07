# Deploy EvoFit to Vercel (beta)

This repo is a **Vite + React** SPA (`npm run build` → `dist/`). Client-side routing requires a fallback to `index.html` — already configured in `vercel.json`.

## Repo checks (local)

From the project root:

```powershell
npm install
npm run build
npm run dev
```

Expected:

1. **`npm install`** — finishes without errors.
2. **`npm run dev`** — Vite prints `ready` and a local URL (e.g. `http://localhost:5173/`).
3. **`npm run build`** — emits `dist/` with `index.html` and hashed assets under `dist/assets/`.

## Mobile responsiveness

The UI targets a narrow phone layout (`max-width: 440px` shell + bottom nav safe areas). Smoke-test on a real device using the deployed Vercel URL or your machine’s LAN IP with `npm run dev -- --host 0.0.0.0`.

## Environment variables

See **`.env.example`**. Copy variable names into **Vercel → Project → Settings → Environment Variables** (typically **Production** and **Preview** for beta builds).

Optional:

- `VITE_GA_MEASUREMENT_ID` — Google Analytics 4 Measurement ID (`G-...`). When set, GA loads and existing `window.gtag` calls from the app receive events.

## Push to GitHub

### If this folder is not a git repo yet

```powershell
cd path\to\EvoFit
git init
git add .
git commit -m "Initial commit: EvoFit beta web app"
```

Create an empty repo on GitHub (no README if you prefer a clean push), then:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

### If `git` is not on PATH (Windows)

Install [Git for Windows](https://git-scm.com/download/win) or use **GitHub Desktop** to initialize and publish the repository.

Ensure `.env`, `.env.local`, and `.env.*` stay untracked (see `.gitignore`). **Do** commit `.env.example`.

## Vercel: step-by-step

1. Go to [vercel.com](https://vercel.com) and sign in (GitHub recommended).

2. **Add New Project** → **Import** your GitHub repository (`YOUR_USERNAME/YOUR_REPO`).

3. **Framework preset:** Vite (auto-detected in most cases).

4. **Build & Output settings** (adjust only if defaults are wrong):

   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

5. **Environment Variables:** add any keys from `.env.example` (e.g. `VITE_GA_MEASUREMENT_ID` for Preview + Production).

6. Click **Deploy**. First deploy produces a URL like `https://your-project.vercel.app`.

7. **Smoke test the live URL:**
   - Open on iPhone/Android browser.
   - `/` landing → `/auth` register/login → `/home` dashboard → `/checkin` flow.

8. **SPA deep links:** `vercel.json` rewrites unknown paths to `index.html`; static files in `dist/assets` are served by Vercel before rewrites apply.

### Custom domain (optional)

Project → **Settings** → **Domains** → add your domain and follow DNS instructions.

---

## Troubleshooting

- **Blank page / wrong asset paths:** Confirm **Output Directory** is `dist` and build succeeded.
- **404 on refresh** for `/home` etc.: Confirm `vercel.json` exists in repo root on the deployed branch.
