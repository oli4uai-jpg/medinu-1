# Deploying CSC GlobalPath to GitHub & Hostinger (`medicos.world`)

This is a **full-stack Express + React/Vite** application (`server.js` serves both the `/api/*` backend routes and the built React frontend from `dist/`). Do **not** deploy it as a static-only site, or `/api/*` endpoints (universities, NEET predictor, counsellors, leads, appointments, auth) will not work.

---

## Exact Hostinger Build & Deployment Settings for `medicos.world`

In **Hostinger hPanel → Websites → `medicos.world` → Node.js Web App (Git Deployment)**:

| Setting | Exact Value |
| --- | --- |
| **Application Type** | `Express` (Node.js Web App) |
| **Repository** | `github.com/oli4uai-jpg/cscglobalpath` |
| **Branch** | `main` |
| **Node.js Version** | `22` (or `24` if available; `20` also works) |
| **Package Manager** | `npm` |
| **Build Command** | `npm run build` |
| **Output Directory** | *(leave blank / none — Express serves `dist/` automatically)* |
| **Entry File** | `server.js` |
| **Start Command** *(if shown)* | `npm start` (runs `node server.js`) |

### Environment Variables (Hostinger hPanel → Environment Variables)

Add these variables in Hostinger before redeploying:

- `NODE_ENV` = `production`
- `APP_URL` = `https://medicos.world`
- `GEMINI_API_KEY` = *(your Gemini API key for AI/NMC sync features)*
- `CSC_ADMIN_PASSCODE` = *(optional strong passcode for Admin/Director console)*

---

## Step 1: Push Latest Fixes to GitHub

Push this updated code to `github.com/oli4uai-jpg/cscglobalpath` (`main` branch) from AI Studio (**Save to GitHub**).

Key fixes included:
- Added root **`server.js`** entry file required by Hostinger Express.
- Updated **`npm run build`** to build both the Vite frontend (`dist/`) and bundled backend (`dist/server.mjs`).
- Upgraded **`esbuild`** to `^0.28.0` to resolve the `vite@8.4.0` `ERESOLVE` peer dependency error during `npm install`.

---

## Step 2: Redeploy on Hostinger

1. Update the Build Settings in Hostinger hPanel using the table above.
2. Click **Deploy / Rebuild**.
3. Verify `https://medicos.world/api/health` returns `{"ok":true,"service":"csc-globalpath",...}` and `https://medicos.world/` loads the full site.

---

## Step 3: Authorize `medicos.world` in Firebase

1. Open **Firebase Console** → project `gen-lang-client-0162014795`.
2. Go to **Authentication** → **Settings** → **Authorized domains**.
3. Add **`medicos.world`** and **`www.medicos.world`** so Google Sign-In works on your live domain.
