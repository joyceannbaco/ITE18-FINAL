# PawCare front-end/backend integration checklist

The front end lives in `front end/`. The NestJS API is a separate project. The shared API client in `api-config.js` and `api-client.js` now selects `http://localhost:3000` for local development and `https://vet-clinic-management-system.onrender.com` on hosted pages. It adds `/api/v1`, sends JSON, and attaches the bearer token after login. Existing portal data flows have not been switched wholesale to the API: the current backend contract is missing ownership-scoped reads and several operations required by the UI. Do not treat local demo records as backend data.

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
- Restrict Pharmacy inventory endpoints to administrator accounts on the server. The front-end admin login is only a user-interface gate and must not be the authorization boundary.
- Avoid using the seeded `admin@vetclinic.com` / `Admin@123` account in a public deployment. Provide safe, resettable test accounts instead.
- Ensure production has `NODE_ENV=production`, database/JWT settings, migrations applied, and an exact `FRONTEND_URL`. Keep secrets outside source control.
- Review database TLS settings. `DB_SSL=true` currently sets `rejectUnauthorized: false`; use the hosting provider's verified certificate configuration for production.
- Confirm appointment conflicts include canceled appointments and enforce the clinic's closed days on the server.
- The current end-to-end test setup does not apply the production `/api/v1` global prefix. Please test the prefixed routes that the deployed front end will call.
- Confirm whether the backend folder will have its own GitHub repository or be moved into a shared monorepo. It is outside the front-end repository inspected here.
- The vaccination module/route is spelled `vacinations`; decide whether to preserve that exact API path or correct it before the front end starts using it.

## Current front-end API helper contract

Set `window.PAWCARE_CONFIG.apiBaseUrl` in `api-config.js` to the API origin. The helper adds `/api/v1`, sends JSON, attaches the stored bearer token, parses JSON errors, and supports the backend's known `POST /auth/login` then `GET /auth/me` flow. Other portal data screens remain in demo-storage mode until the backend team confirms the complete endpoint contract above.
