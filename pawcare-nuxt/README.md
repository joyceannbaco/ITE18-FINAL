# PawCare front end (Nuxt 3 + Pinia)

Veterinary clinic portals: Client, Doctor, Front Desk, Pharmacy and Admin.

## Run

```bash
npm install
npm run dev          # http://localhost:8080  (port 3000 is kept free for the real API)
```

No backend needed: the app ships with a **mock API** (`server/api/v1`, data in `server/data/seed.json`).
It resets whenever the server restarts.

| Portal      | Email                    | Password     |
| ----------- | ------------------------ | ------------ |
| Admin       | admin@pawcare.test       | Admin123!    |
| Doctor      | doctor@pawcare.test      | Doctor123!   |
| Front Desk  | frontdesk@pawcare.test   | Desk123!     |
| Pharmacy    | pharmacy@pawcare.test    | Pharma123!   |
| Client      | olivia@pawcare.test      | Client123!   |

Staff invitation demo: `/?staffInvite=demo-invite-doctor`

Use the real backend instead: `NUXT_PUBLIC_API_BASE=https://your-api-host npm run dev`.

## Production

The repository's root homepage redirects to the generated static site in
`pawcare-site/`. Render can publish the repository root as a static site.
After changing the Nuxt source, regenerate the published files before committing.

From PowerShell in `pawcare-nuxt` run the following commands.

```powershell
$env:PAWCARE_BUILD_DIR = ".nuxt-static-build"
$env:NUXT_APP_BASE_URL = "/pawcare-site/"
$env:NODE_ENV = "production"
npm run generate
```

Copy the contents of `.output/public` into the repository's `pawcare-site`
folder, replacing the previous generated files. The static site uses the
configured external clinic API. The local mock server is not included in the
static deployment.

```bash
npm run build && node .output/server/index.mjs   # keeps the mock API working
```

`npm run generate` makes a static site with no mock API, so set `NUXT_PUBLIC_API_BASE` first.
Sub-path hosting: `NUXT_APP_BASE_URL=/repo-name/`.

## Structure

| Folder / file | Role |
| --- | --- |
| `pages/` | Routes: `index` (login), `admin`, `client`, `doctor`, `front-desk`, `pharmacy` |
| `components/auth/`, `components/ui/` | Login, register and staff-invite forms, `FormField`, `AlertMessage` |
| `components/admin/` | Sidebar, Topbar, PageHeading, StatCard and the six Admin views |
| `stores/` | Pinia: `auth` (session), `admin` (users, filters, actions), `appearance` (dark mode) |
| `composables/` | `useApi` (all HTTP), `usePortalNavigation`, `usePawcare`, `useLegacyPortal` |
| `middleware/portal-auth.js` | Route guard for portals that need a signed-in user |
| `plugins/app-init.client.js` | Restores the session and dark mode on start |
| `utils/` | `portals` (roles/paths), `accounts` (role labels, formatting), `csv` |
| `server/` | Mock API: auth, users (admin only) and generic CRUD for every clinic resource |
| `assets/css/` | Original stylesheets (unchanged), imported by the page that used them |
| `public/legacy/` | Original scripts still powering the Client, Doctor, Front Desk and Pharmacy screens |

## Migration status

- Rebuilt as Vue components with Pinia: **login / register / staff invite** and the **whole Admin portal**.
- Still running the original scripts (inside Nuxt pages, behind the same route guard, API client setting and login): **Client, Doctor, Front Desk, Pharmacy**. Their logic is in `public/legacy/` and is the next thing to port, one portal at a time, using the Admin portal as the pattern.
