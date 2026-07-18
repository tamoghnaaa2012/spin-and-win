# 🎡 Spin & Win

A complete, production-ready "Spin the Wheel" promotional web app.

- **Customer side**: an animated, canvas-based prize wheel with confetti, a
  winning popup, QR-code coupons, copy/share buttons — fully responsive.
- **Admin side**: a password-protected dashboard to manage prizes (unlimited,
  weighted, capped, colored, iconed), coupons, CSV import/export, and
  branding/campaign settings.
- **Data**: runs out of the box with a local mock database (your browser's
  `localStorage`) — no backend or account needed to try it. Flip a config
  switch to connect it to a real Firebase Firestore project when you're
  ready to go live.

---

## 1. Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. That's it — the app works fully offline with the
mock database. Prize spins, coupons, and settings persist in your browser's
`localStorage` (per-device only).

**Default admin login** (mock mode): `admin` / `changeme123`
(configurable in `.env`, see below). Reach the admin panel at `/#/admin`, or
the small "Admin login" link in the footer of the spin page.

---

## 2. Project structure

```
src/
  components/
    customer/     # The public-facing spin wheel experience
      SpinWheel.jsx        # canvas wheel + spin animation
      SpinButton.jsx
      WinningModal.jsx     # coupon, QR code, copy/share
      CustomerPage.jsx     # ties it all together
    admin/         # The admin panel
      Login.jsx
      AdminLayout.jsx
      Dashboard.jsx
      PrizeManager.jsx     # add/edit/delete/reorder/enable/CSV
      CouponManager.jsx
      Settings.jsx
    common/         # Shared bits: QR code, confetti trigger point, spinner…
  context/
    AppContext.jsx  # prizes / settings / coupons / history, shared state
    AuthContext.jsx # admin auth session
  services/
    database.js     # the ONLY file the app talks to for data — auto-switches
                     # between Firestore and the local mock DB
    auth.js          # same idea, for admin login
  firebase/
    firebaseConfig.js  # reads .env, initializes Firebase only if configured
    mockDb.js           # localStorage-backed implementation
  utils/
    prizeSelection.js  # weighted random selection + eligibility rules
    couponGenerator.js # unique coupon code generation
    csv.js              # CSV import/export helpers
    confetti.js, sound.js
  data/
    defaultData.js   # seed prizes + settings shown on first run
```

Every screen reads/writes through `src/services/database.js`, never directly
against Firestore or `localStorage`. That's the seam that makes Firebase
optional.

---

## 3. Configuration

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `VITE_ADMIN_USERNAME`, `VITE_ADMIN_PASSWORD` | Admin login credentials, mock-auth mode only |
| `VITE_FIREBASE_*` | Firebase project config (leave blank to stay in mock mode) |
| `VITE_BASE_PATH` | Deployment base path, e.g. `/spin-and-win/` for GitHub Pages project sites |

No `.env` file at all is a valid setup — the app runs entirely in local mock
mode with default demo credentials.

> ⚠️ **About the mock admin login**: since this is a static site with no
> server, the mock credentials are compiled into the JS bundle and are not
> truly secret. This is fine for demos, internal tools, or trusted small
> teams. For a public production deployment, connect Firebase (below) and
> use real Firebase Authentication instead.

---

## 4. Deploying to GitHub Pages

1. Push this project to a GitHub repository.
2. In `vite.config.js`, set `base` to match your repo name, e.g.:
   ```js
   base: '/your-repo-name/'
   ```
   (Skip this if deploying to a custom domain or a `<username>.github.io`
   user/organization page — use `base: '/'` instead.)
3. Build and deploy:
   ```bash
   npm run build
   npm run deploy
   ```
   This uses the included `gh-pages` package to push the `dist/` folder to
   the `gh-pages` branch.
4. In your GitHub repo settings → Pages, set the source to the `gh-pages`
   branch (root).
5. Your app will be live at `https://<username>.github.io/<repo-name>/`.

The app uses a `HashRouter` (URLs look like `.../#/admin`) specifically so
that GitHub Pages' static file server — which has no way to rewrite deep
links like `/admin` back to `index.html` — always works correctly, including
on hard refreshes and shared links.

---

## 5. Connecting Firebase Firestore (optional, for production)

By default the app stores everything in the browser. To make data shared
across devices/customers and durable, connect Firebase:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. **Firestore**: Build → Firestore Database → Create database (start in
   production mode; see suggested security rules below).
3. **Authentication**: Build → Authentication → Sign-in method → enable
   Email/Password. Then Users → Add user to create your admin login.
4. **Web app config**: Project settings → General → "Your apps" → Add app
   (</> icon) → copy the config values.
5. Paste those values into your `.env` file's `VITE_FIREBASE_*` variables.
6. Restart the dev server (or rebuild). The app auto-detects the config and
   switches every read/write in `src/services/database.js` and
   `src/services/auth.js` from mock mode to live Firestore/Auth — no other
   code changes needed.

### Suggested Firestore security rules

These allow anyone to read prizes/settings (needed for the public wheel) and
create spin records/coupons, but only an authenticated admin can modify
prizes, settings, or delete data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /prizes/{prizeId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /settings/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /coupons/{couponId} {
      allow read: if request.auth != null;
      allow create: if true;
      allow update, delete: if request.auth != null;
    }
    match /spinHistory/{recordId} {
      allow read: if request.auth != null;
      allow create: if true;
      allow update, delete: if request.auth != null;
    }
  }
}
```

Adjust to your own risk tolerance — e.g. you may want to rate-limit spin
writes with Firestore App Check or Cloud Functions in a high-traffic public
promotion to prevent abuse.

---

## 6. How the business logic works

- **Weighted selection** (`utils/prizeSelection.js`): each prize has a
  `probability` field treated as a relative weight — they don't need to sum
  to 100.
- **Eligibility filtering**: a prize is only ever eligible if it's
  `enabled` AND (`maxWinners` is `0`/unlimited OR `winnersCount <
  maxWinners`). This is how "automatically remove exhausted prizes" and
  "prevent selection of disabled prizes" are implemented — filtering happens
  live on every wheel render and every spin, not via a background job.
- **"No win" slices**: mark a prize with "This is a 'no win' slice" in the
  admin Prize form (`isLosingSlice: true`) — e.g. a "Try Again" wedge. No
  coupon is generated and no confetti fires for these.
- **Coupon codes**: generated as `PREFIX-XXXX-XXXX` using a character set
  that excludes visually confusable characters (0/O, 1/I/L), with a
  uniqueness check against already-issued codes.
- **Recording a spin** (`services/database.js#recordSpinResult`): in one
  call, increments the winning prize's `winnersCount`, creates the coupon
  (if any), and appends a spin-history record.

---

## 7. Customizing

- **Prizes**: Admin → Prizes. Add as many as you like, set icon/color/weight/
  cap, drag order with the ↑/↓ buttons, import/export via CSV.
- **CSV columns**: `id,label,icon,color,probability,maxWinners,winnersCount,enabled,order,isLosingSlice`
- **Branding & wheel look**: Admin → Settings.
- **Campaign window**: Admin → Settings → Campaign dates. Outside the
  window, customers see a "not currently running" message instead of the
  wheel.
- **Colors/fonts**: design tokens live at the top of `src/index.css`
  (customer theme) and `src/components/admin/admin.css` (admin theme).

---

## 8. Tech stack

- React 18 + Vite
- React Router (HashRouter, for static-hosting compatibility)
- `canvas-confetti` for the win celebration
- `qrcode` for coupon QR codes
- Firebase (Firestore + Authentication), fully optional
- Plain CSS with a small design-token system — no UI framework dependency

---

## 9. Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run deploy` | Build and push `dist/` to the `gh-pages` branch |
