# PawCare front-end/backend integration checklist

The workspace contains the frontend in `front end/` and a separate NestJS backend copy in `Vet-Clinic-Management-System-main (1)/Vet-Clinic-Management-System-main/`. The current account feature adds backend routes and access-control changes in that local copy; the backend team must bring those changes into its repository and deploy them for the live UI to work.

## Findings from the current backend source

- The frontend URL configuration is correct: local API origin `http://localhost:3000`, hosted API origin `https://vet-clinic-management-system.onrender.com`, and `/api/v1` prefix. The backend also sets the global prefix to `/api/v1`.
- The backend's `main.ts` uses strict CORS. In production, if `FRONTEND_URL` is missing, it sets the allowed origin to `false`, so browser requests from the deployed frontend are blocked. Set the backend Render environment variable `FRONTEND_URL` to `https://ite18-final.onrender.com`. Add any local dev origins used (for example, `http://localhost:5500`) as comma-separated origins. Redeploy the backend after changing its environment.
- Backend auth routes match the shared API helper: `POST /api/v1/auth/login` accepts `{email,password}` and returns `access_token`; `GET /api/v1/auth/me` returns the authenticated user profile. The helper attaches `Authorization: Bearer <access_token>`.
- The backend seed source creates an `ADMIN` user. Client registration uses `POST /api/v1/auth/register` to create a User with role `Owner` and a linked Owner profile. The Pharmacy login accepts authenticated non-admin users; a dedicated `Pharmacist` role has not been added to the backend enum.
- Client, Doctor, Front Desk, and Pharmacy login forms now authenticate against the API and verify the expected role. Most portal records and data screens still use browser demo/localStorage flows; authentication does not yet migrate those records to the API.
- Backend controllers have a global JWT guard, but most resource controllers have no role decorators or owner scoping. Their `GET /owners`, `/pets`, `/appointments`, `/medical-records`, `/prescriptions`, `/payments`, and `/medicines` return broad lists. Do not bind client-facing screens to those list routes until backend role and record ownership filters are enforced.
- The API uses UUID foreign keys while the frontend demo creates IDs such as `OW-*`, `PET-*`, and `APT-*`. The frontend must load database IDs and lookup records instead of sending those demo IDs.
- The frontend appointment UI has separate date/time and statuses such as Confirmed/Waiting. The API appointment DTO requires `pet_id`, `vet_id`, `appointment_status_id`, and `appointment_date`, with only an optional `reason`; its seeded appointment status names are Scheduled/Completed/Cancelled/No-Show. The integration needs an agreed status mapping and ISO date/time/timezone format.
- The API pet DTO needs `owner_id`, `breed_id`, `gender`, `date_of_birth`, and `weight_kg`; the frontend currently has text species/breed and units that can be kg or lbs. Load species/breed UUIDs and convert weight to kg on save.
- API prescription details only have medicine, dosage, quantity, and unit price. The frontend medicine recommendation form also needs purpose, frequency, instructions, and a required stop date. The backend contract needs those fields before the full feature can be connected without losing data.
- API medicine records expose name, description, unit price, and stock quantity; Pharmacy UI also stores category, unit, expiry, date added, and supplier. Confirm/add those backend fields before moving the Pharmacy inventory off localStorage.
- The seed source includes a fixed admin password in source. Rotate it in the deployed service and move demo credentials into environment configuration before public use.

Do not treat local demo records as backend records. Connect one role at a time after CORS, role accounts, authorization, and DTO mappings are confirmed.

## Account feature added in the current workspace

- Public client registration: the deployed Swagger screenshot lists `POST /api/v1/register`; the local backend copy currently mounts `POST /api/v1/auth/register`. The frontend tries the documented deployed path first and falls back to the local path on 404/405. Both must be public and accept email, password, first name, last name, phone number, and optional address, then create an Owner account/profile and return the agreed token/profile response.
- Signed-in client profile: `GET /api/v1/owners/me` returns only the owner profile linked to the caller's JWT user ID.
- Admin employee creation: `POST /api/v1/users` has an Admin role guard in the local backend copy. The Pharmacy frontend no longer exposes employee account creation.
- Staff self-registration now starts with an email and requested role. `POST /api/v1/auth/staff-requests` creates a pending Doctor, Front Desk, or Pharmacy request; it does not create a login account yet.
- Admin review is at `Admin/index.html` in the frontend. It uses `GET /api/v1/users/staff-requests`, `PATCH /api/v1/users/staff-requests/:id` with `{ "status": "approved" | "rejected" }`, and `POST /api/v1/users/staff-requests/:id/resend`.
- Approval creates a one-use invite valid for 72 hours and emails it. The invite flow uses `GET /api/v1/auth/staff-invites/:token` and `POST /api/v1/auth/staff-invites` with `{ token, first_name, last_name, phone_number, password }`. Completing the invite creates the staff login and returns a bearer token.
- Staff first name, last name, and phone are saved on the staff `users` record; the local backend copy includes a migration adding those nullable columns.
- Staff role values must be exactly `Veterinarian`, `Receptionist`, and `Pharmacist` in the API response. The Pharmacy portal accepts only the `Pharmacist` role.
- The local backend copy includes these API routes, role value, entity, migration, and email sender, but the live Render backend does not gain them until the backend team ports and deploys the changes. The backend folder is not a Git repository in this workspace.
- For approval notifications, configure backend Render environment variables `RESEND_API_KEY` (Resend API key), `EMAIL_FROM` (a sender address verified by Resend), and `STAFF_INVITE_URL=https://ite18-final.onrender.com/`. The backend code can fall back to the first origin in `FRONTEND_URL`, but setting `STAFF_INVITE_URL` explicitly avoids malformed invite links. Apply the new database migration before enabling the routes.
- To run migrations in the backend project, use `npm run migration:run` after installing dependencies and configuring the production database. Then deploy the backend service and verify the staff-request endpoints in Swagger.
- The account feature source is in the local backend copy, which has no `.git` directory. Backend team must port these files to its maintained repository, deploy the backend, and verify that database migrations/schema support the transaction. Do not expect the current hosted API to expose these routes until that deployment is done.
- Employee creation makes login accounts only. It does not yet create detailed Veterinarian/Receptionist staff profile records. Portal business data remains local/demo data.

## Front-end connection status

- API origin selection, `/api/v1` prefix, JSON requests, bearer token storage, login (`POST /auth/login` followed by `GET /auth/me`), health check, and resource request helpers are in `api-config.js` and `api-client.js`.
- The portal screens still use their existing local/demo data stores. Wiring them directly to broad list endpoints would expose one person's records to another, and the API does not yet provide a safe signed-in-owner data scope.
- Client registration and public booking remain local-only until the backend supplies the required create workflows and ID mapping. The public booking form currently creates browser-only IDs, while the API requires database UUIDs for pets, vets, and appointment statuses.
- Please confirm API CORS allows the deployed frontend origin and localhost development origins. The app should be considered integrated only after authenticated role-based flows and their records are served by the API.

## Please send the front-end team

- The deployed API origin, such as `https://api.example.com` (without `/api/v1`).
- The development API origin and how the front end should reach it.
- Confirmation that API routes use `/api/v1` in production.
- The OpenAPI JSON URL and a current Swagger UI URL.
- Exact request/response examples and error responses for each endpoint.
- Allowed frontend origins for `FRONTEND_URL`, including the final GitHub Pages or hosting origin.
- Seeded test accounts for each role (owner, receptionist, veterinarian, admin) and confirmation they contain no real passwords or data.
- The role values the API returns and accepts. Please standardize `Admin`/`ADMIN`, `Veterinarian`/`VET`, and similar values.
- Confirmation of token expiration, refresh/logout behavior, and the expected `Authorization: Bearer <access_token>` header.
- Which account/profile record is returned for each login role, and how an owner user maps to an owner record.

## API behaviors needed by the screens

- **Client registration:** an endpoint that creates a user and owner profile, plus the first pet if supported. The current API login endpoint alone does not provide registration.
- **Profile:** get and update the signed-in user's profile, with role-scoped data.
- **Owners:** list/get/create/update owners; define which roles may perform each action.
- **Pets:** list by owner, get/create/update, archive, restore, and permanent delete. The current API uses `owner_id`, `breed_id`, `gender`, `date_of_birth`, and `weight_kg`; provide mapping rules for the front-end fields and weight units.
- **Species and breeds:** list species and breeds filtered by species. Public registration/booking needs these lists without exposing write access.
- **Appointments:** list by owner/pet/veterinarian/date, create, update/reschedule, cancel, and return a clear status. Define timezone/date format, availability rules, and how to select `appointment_status_id` and `vet_id`.
- **Clinic hours:** enforce Monday–Saturday availability and Sunday closure on the server as well as in the UI.
- **Medical records and vaccinations:** specify list/create/update permissions and response shapes.
- **Medicine recommendations and prescriptions:** define whether a recommendation is a prescription; include purpose, dosage, frequency, instructions, required stop date, and the related pet/doctor IDs. The current prescription DTOs do not expose all of those form fields.
- **Inventory and payments:** define the fields, list filters, and role permissions needed by Front Desk and Pharmacy screens.
- **Photos:** tell us whether photos are uploaded to an API endpoint or image storage service, including size/type limits and the URL returned.

## Backend items to resolve before wiring screens

- Standardize role naming across the role enum, create-user DTO, seed data, JWT claims, role decorators, and tests. The reviewed code uses mixed title-case and uppercase role values.
- Add role and ownership authorization to the data endpoints. The global JWT guard requires sign-in, but many controllers do not specify role restrictions; users must only access records they are allowed to see.
- Restrict Pharmacy inventory endpoints to administrator accounts on the server. A frontend role check must not be the authorization boundary.
- Avoid using the seeded `admin@vetclinic.com` / `Admin@123` account in a public deployment. Provide safe, resettable test accounts instead.
- Ensure production has `NODE_ENV=production`, database/JWT settings, migrations applied, and an exact `FRONTEND_URL`. Keep secrets outside source control.
- Review database TLS settings. `DB_SSL=true` currently sets `rejectUnauthorized: false`; use the hosting provider's verified certificate configuration for production.
- Confirm appointment conflicts include canceled appointments and enforce the clinic's closed days on the server.
- The current end-to-end test setup does not apply the production `/api/v1` global prefix. Please test the prefixed routes that the deployed front end will call.
- The Admin portal uses `GET /api/v1/users`, `POST /api/v1/users`, and `PATCH /api/v1/users/:id` for the user directory, account creation, and inline/bulk role updates. The backend must apply `@Roles('ADMIN')` to all user listing, detail, update, and delete routes; the local backend copy now adds those guards. The frontend-only role gate is not an authorization boundary.
- Server-wide audit logs, editable system settings, and content-management APIs are not present in the current backend. The Admin portal reports API health, records actions only in this browser, and labels this limitation; add protected server endpoints before treating those functions as system-wide.
- Confirm whether the backend folder will have its own GitHub repository or be moved into a shared monorepo. It is outside the front-end repository inspected here.
- The vaccination module/route is spelled `vacinations`; decide whether to preserve that exact API path or correct it before the front end starts using it.

## Current front-end API helper contract

Set `window.PAWCARE_CONFIG.apiBaseUrl` in `api-config.js` to the API origin. The helper adds `/api/v1`, sends JSON, attaches the stored bearer token, parses JSON errors, and supports the backend's known `POST /auth/login` then `GET /auth/me` flow. Other portal data screens remain in demo-storage mode until the backend team confirms the complete endpoint contract above.
