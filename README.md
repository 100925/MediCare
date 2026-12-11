# MediCare — Smart Hospital and Appointment Management System

A runnable student project for managing a fictional outpatient clinic. Patients book visits, doctors record consultations, and administrators manage doctors and billing.

## Run in VS Code on Windows

1. Install Node.js 22.13 or later (Node 24 LTS recommended), VS Code and Git.
2. Extract the ZIP. In VS Code choose **File → Open Folder** and select the MediCare folder containing **package.json**. Windows can create two nested MediCare folders during extraction.
3. Choose **Terminal → New Terminal** and run:

```powershell
node -v
npm.cmd ci
npm.cmd run dev
```

4. Open **http://127.0.0.1:5173**. Keep this terminal running. The same command starts Vite and Express. Stop both with Ctrl+C.
5. Choose **Patient**, **Doctor** or **Admin** under **Explore a demo account**. You can also sign in using the accounts below.

| Role | Email | Local demo password |
| --- | --- | --- |
| Patient | patient@medicare.test | MediCareDemo1! |
| Doctor | doctor@medicare.test | MediCareDemo1! |
| Admin | admin@medicare.test | MediCareDemo1! |

The first local start seeds four future slots. For a later demo, sign in as Doctor → Availability and publish more slots. Local times are displayed in the browser's timezone. Development stores records in data/portal.db and encrypted reports in data/reports. Keep data/local-secret alongside them when restarting. No external account or .env is required for this mode.

## Five-minute walkthrough

1. **Doctor → Availability**. Publish a future slot on the hour or half hour, within 24 hours to demonstrate a reminder.
2. **Patient → Find a doctor**. Search for General medicine and select the time to book. The Overview lists upcoming visits within 24 hours. Reminders appear in-app and refresh every minute while the workspace is open.
3. **Patient → Appointments → Medical reports**. Choose a fictional PDF up to 2 MB. The assigned doctor can download it.
4. **Doctor → Appointments**. Open the visit, enter fictional notes and follow-up instructions, then complete it. This issues a prescription and a consultation invoice together. Doctors can complete a demonstration visit immediately.
5. **Patient → Medical history**. Read the completed visit, rate it, and use **View invoice → Print / Save PDF**.
6. **Admin → Appointments**. Mark the invoice paid. **Overview** shows counts, collected fees and outstanding amounts by doctor. **Doctor accounts** provisions additional doctors. New patients can register from the sign-in screen.

A cancellation keeps its history and releases the future time for another booking. The original consultation fee is saved when the patient books. Doctors see their own visits, patients see their own records, and admin receives scheduling and billing fields.

## Verify

In a second terminal, from the project root:

```powershell
npm.cmd test
npm.cmd run build
```

Tests create temporary isolated data. To serve the compiled frontend and API together, stop the development server and run **npm.cmd start** after building, then open **http://127.0.0.1:5000**.

## Project map

| Location | Purpose |
| --- | --- |
| src/main.jsx | React authentication, dashboards, scheduling, clinical and billing screens |
| src/api.js, src/style.css | API client, formatting, responsive styles and Tailwind |
| server/index.js | Startup, storage selection, secret loading and seeding |
| server/app.js | Express routes, JWT access checks and visit workflows |
| server/store.js | MongoDB and SQLite adapters with version-checked writes |
| server/accounts.js | Account validation and seed data |
| server/reports.js | Encrypted PDF storage, local or Cloudinary |
| tests/workflow.test.js | HTTP integration tests |
| docs/TEAM.md | Three complete teammate messages with branches and commit plans |
| docs/GITHUB.md | Import through a PR, clone and contribute from VS Code |

## MongoDB, Cloudinary and deployment

For a hosted **fictional-data demonstration**, create a separate MongoDB database, a database user, and a Cloudinary account. Use **MongoDB** by setting MONGODB_URI to the connection string with an explicit database name. With MongoDB, the app creates only the configured administrator. Sign in as admin to add a doctor, then register a patient and publish doctor slots.

For local cloud-mode testing, copy .env.example to .env and set the server variables below. Stop and restart the API after changes. A frontend pointed at a remote API must be rebuilt after changing VITE_API_BASE.

| Host | Setting | Value |
| --- | --- | --- |
| Render web service | Root / build / start | Repository root / npm ci --include=dev / npm start |
| Render | NODE_ENV | production |
| Render | MONGODB_URI | Your Atlas URI including database name, with network access configured for the backend |
| Render | CLOUDINARY_URL | Cloudinary account URL containing its API credentials |
| Render | JWT_SECRET | Stable, randomly generated secret of at least 32 characters |
| Render | ADMIN_EMAIL, ADMIN_PASSWORD | Initial administrator login, password 10–72 bytes |
| Render | CLIENT_ORIGIN | Exact HTTPS Vercel origin with no trailing slash |
| Vercel frontend | Framework / root | Vite / repository root |
| Vercel frontend | Install / build / output | npm ci --include=dev / npm run build / dist |
| Vercel frontend | VITE_API_BASE | HTTPS Render service URL with no trailing slash |

Use Node 24 for both hosts. Generate a secret locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. The backend binds to the host-provided PORT. The frontend requests /api on the configured API origin. Keep server credentials on the backend. The JWT secret also protects stored report encryption keys, so retain it with your backup. Admin bootstrap credentials create the account on first startup; changing those variables later does not reset its password. Check /api/health, then repeat the walkthrough against the hosted service. Live provider connections require your accounts.

## Troubleshooting

- **Cannot find package.json** — open the folder where package.json and README.md appear together.
- **PowerShell blocks npm.ps1** — use npm.cmd exactly as shown.
- **node:sqlite unavailable** — check node -v in the VS Code terminal and restart VS Code after installing Node 24. A SQLite experimental warning on some Node releases is informational.
- **Blank page or API connection refused** — use the Vite address printed by npm run dev, keep both processes running, and check the API at http://127.0.0.1:5000/api/health. Opening index.html directly bypasses Vite.
- **Port in use** — stop an earlier project terminal with Ctrl+C. To change the API port locally, set PORT in .env before restarting the dev command.
- **No doctor slots** — publish a future slot as the doctor. The four sample slots are added only on initial setup.

## Explore appointment and billing reports

Use fictional data for the demo. Open **Reports → Appointment ledger** to
browse the month, filter appointment times by local date and sort matching
rows. **Download filtered CSV** includes matches across all pages and uses
the underlying timestamps. Keep exported files private.

With the doctor demo, compare the **Clinic day sheet** with **Doctor schedule
utilization**. In the admin demo, check **Billing by doctor** against
**Outstanding invoices** before and after recording payment.

Run `npm test` and `npm run build` before submitting changes. The verification
workflow runs both commands on Node.js 22 and 24 for pull requests.
