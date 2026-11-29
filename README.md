# WealthTrack

WealthTrack is a React/Vite personal finance frontend connected to the Express,
MongoDB, and JWT backend in the adjacent `../backend` directory in the local
workspace. Transactions, categories, budgets, savings goals, user
authentication, and dashboard data are loaded from that API. `db.json` is
retained as legacy demo data and is not used by the app.

## Documentation

- [Functional guide](docs/functional-guide.md): user workflows, screen behavior,
  validation, and current feature limitations.
- [User guide](docs/user-guide.md): step-by-step instructions for login,
  budgets, savings goals, transactions, insights, AI, and logout.
- [Technical guide](docs/technical-guide.md): architecture, request flow,
  authentication, API integration, data mapping, setup, and development notes.
- [Deployment guide](docs/deployment-guide.md): step-by-step production build
  and deployment to Netlify and Render.
- Backend API reference: `backend/docs/api.md` in the local workspace or the
  backend repository's `docs/api.md`.

## Run locally

### 1. Configure and start the backend

Follow `backend/docs/setup.md` in the local workspace. Configure the backend's
`.env` with a MongoDB connection string and a secure JWT secret, then run:

```powershell
cd ..\backend
npm install
npm run dev
```

The API listens at `http://localhost:5000`; its Swagger documentation is at
`http://localhost:5000/api-docs`. API endpoints use the `/api/v1` prefix.

### 2. Configure and start the frontend

In another terminal:

```powershell
cd ..\wealthtrack
npm install
```

Set `VITE_API_BASE_URL=http://localhost:5000/api/v1` in
`.env.development` (this is also the default). To use the optional Gemini
assistant locally, add `GEMINI_API_KEY` and `GEMINI_MODEL` to that file.
Do not commit real API keys.

Then start Vite:

```powershell
npm run dev
```

Open the URL printed by Vite, create an account, and sign in. The frontend
stores the returned JWT for authenticated API requests. The backend's sample
categories can be loaded using its seed script; it currently creates Salary,
Food, Transport, and Investment. Seeding replaces the configured database, so
only use it with a disposable development database. Administrators can create
and manage additional shared categories in **Admin Dashboard → Categories**.
A new database has no categories until they are added or seeded; user-facing
selectors show active categories only.

## API integration

The Axios client in `src/api/axiosClient.js` adds the bearer token and uses the
configured API base URL. Feature services unwrap the backend response envelope
and normalize MongoDB IDs for the UI. See `backend/docs/api.md` in the local
workspace or the backend repository for routes, payloads, and validation rules.

Savings goals and savings transactions are linked. When a **Savings**
transaction is created or edited, the form can select a goal (or remain a
general savings transaction). Linked transaction changes automatically
recalculate the goal's `currentAmount` and status.

## Frontend commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview a production build |
