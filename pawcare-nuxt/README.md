# PawCare frontend

## Local demonstration mode

The frontend uses the browser-local demo adapter in
`public/legacy/local-demo.js`. It does not contact the clinic backend.
Demo changes are stored in the current browser's local storage and are shared
by the portals on the same site. They do not sync between devices or with the
clinic backend. Use fictional data only.

## Run locally

```powershell
cd "D:\ite18\front end\front end\pawcare-nuxt"
npm install
npm run dev
```

Open http://localhost:8080.

## Demo accounts

| Portal | Email | Password |
| --- | --- | --- |
| Admin | admin@pawcare.test | Admin123! |
| Doctor | doctor@pawcare.test | Doctor123! |
| Front Desk | frontdesk@pawcare.test | Desk123! |
| Pharmacy | pharmacy@pawcare.test | Pharma123! |
| Client | olivia@pawcare.test | Client123! |

These are fictional browser-only demonstration accounts.
To reset demo records, remove the `pawcare-local-demo-v1` item from the
browser's local storage and sign in again. This removes local demo changes.

## Publish the static frontend

From `pawcare-nuxt` run

```powershell
$env:PAWCARE_BUILD_DIR = ".nuxt-static-build"
$env:NUXT_APP_BASE_URL = "/pawcare-site/"
$env:NODE_ENV = "production"
npm run generate
```

Copy the contents of `.output/public` into the repository's `pawcare-site`
folder. The repository root homepage redirects there. The generated site
requires no application server.

## Tests

```powershell
node --test tests/*.test.cjs
```

The local adapter is intended for demonstrations. A shared production system
will need the real backend integration restored.
