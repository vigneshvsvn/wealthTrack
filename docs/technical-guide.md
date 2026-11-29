# WealthTrack Technical Guide

## 1. System architecture

WealthTrack is a React/Vite frontend with an Express/MongoDB backend. The
browser communicates with the REST API through a shared Axios client. The
backend authenticates requests with JWT bearer tokens and scopes user-owned
records using the authenticated identity.

```mermaid
flowchart LR
  Browser[React pages and components]
  Redux[Redux Toolkit store]
  Services[Feature service modules]
  Axios[Axios client]
  API[Express REST API /api/v1]
  Auth[JWT auth middleware]
  Mongo[(MongoDB)]
  Gemini[Gemini function]

  Browser --> Redux
  Browser --> Services
  Redux --> Services
  Services --> Axios
  Axios --> API
  API --> Auth
  API --> Mongo
  Browser --> Gemini
```

The optional AI function is a separate application endpoint. It receives
financial summary data supplied by the frontend and does not use the REST API
base path.

## 2. Technology and responsibilities

| Area | Technology | Responsibility |
| --- | --- | --- |
| UI | React 19, JSX | Screens, forms, page-level interactions |
| Build/dev server | Vite | Local development and production bundling |
| Routing | React Router | Public, authenticated, and admin routes |
| Shared client state | Redux Toolkit / React Redux | Auth, transactions, budgets, savings-goal state |
| HTTP | Axios | API transport, base URL, bearer-token header |
| Backend | Express 5 | REST routes, validation, auth/role checks |
| Persistence | MongoDB/Mongoose | Users, categories, transactions, budgets, savings goals |
| Charts | Recharts | Data visualizations |
| Styling | Tailwind CSS | Layout and visual styling |
| AI | `@google/genai` via local Netlify-style function | Optional financial-data Q&A |

`db.json` is legacy demo data and is not part of the current application
runtime. JSON Server has been removed from the frontend package scripts and
dependencies.

## 3. Frontend source layout

```text
src/
  api/axiosClient.js              Shared Axios client and response helpers
  app/                            Router and root app component
  components/
    admin/                        Admin overview and management panels
    ai/                           AI assistant interface
    common/                       ProtectedRoute and RoleGuard
    layout/                       Header, sidebar, and application shell
    transactions/                 Transaction form and filter controls
  config/appConfig.js             App labels and default currency
  features/
    ai/                           Gemini function service
    auth/                         Auth service and auth state
    budgets/                      Budget service and Redux slice
    savings/                      Savings-goal service and Redux slice
    transactions/                 Category/transaction services and slice
  pages/                          Route-level screens
  store/store.js                  Redux store configuration
```

## 4. Routing and authorization

Routes are declared in `src/app/routes.jsx`.

| Route | Access |
| --- | --- |
| `/` | Public |
| `/login`, `/signup` | Public |
| `/dashboard`, `/transactions`, `/budgets`, `/savings`, `/insights`, `/analytics`, `/profile` | Authenticated |
| `/admin` | Authenticated `ADMIN` |
| Any unmatched path | Not found |

`ProtectedRoute` checks the current Redux auth state. `RoleGuard` checks the
authenticated user's role before rendering admin routes. These guards are
user-experience controls; the backend independently verifies the JWT and role
for protected API routes.

## 5. Authentication lifecycle

1. Signup sends `firstName`, `lastName`, `email`, and `password` to
   `POST /api/v1/auth/register`.
2. Login sends credentials to `POST /api/v1/auth/login`.
3. The service reads `data.token` and `data.user`, stores the JWT under
   `wealthtrack_token` and the user JSON under `wealthtrack_user`, and returns
   the normalized user to Redux.
4. On application startup, the auth slice restores the user only when both
   values exist and the stored JSON parses.
5. The Axios request interceptor adds
   `Authorization: Bearer <JWT>` to API requests.
6. Logout removes both local-storage entries and resets Redux auth state.

The AI function request is excluded from the bearer-token header. Tokens are
stored in browser local storage, which is convenient for this app but exposed
to JavaScript executing in the page; production deployments should account for
the XSS implications and use HTTPS.

## 6. API configuration and request flow

The Axios client is in `src/api/axiosClient.js`.

- `VITE_API_BASE_URL` configures the API root.
- Local default: `http://localhost:5000/api/v1`.
- Requests are JSON and use a 10-second default timeout.
- The AI function request uses the frontend origin and a 60-second timeout.
- API response errors are surfaced to the calling service/page; auth-protected
  requests do not send a `userId` query parameter to choose an owner. The
  backend derives the user from the JWT.

The shared response helpers:

- `getResponseData(response)` unwraps the backend's `{ success, data }`
  envelope.
- `normalizeResource(resource)` maps MongoDB `_id` to UI `id` and normalizes
  an object-valued `userId`.

Feature services are responsible for endpoint paths and feature-specific
mapping. For authoritative paths, validation rules, and status codes, see the
[backend API reference](../../backend/docs/api.md).

## 7. Endpoint/service mapping

| Frontend service | Backend endpoints | Notes |
| --- | --- | --- |
| `authService.js` | `POST /auth/register`, `POST /auth/login`, `GET /users`, `PUT /users/:id`, `DELETE /users/:id` | Admin user listing and user-management requests require the matching backend role/access |
| `categoryService.js` | `GET /categories`, `GET /categories/management`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` | Categories are shared; the regular list returns active categories and the admin-only management list includes inactive categories |
| `transactionService.js` | `GET/POST /transactions`, `PUT/DELETE /transactions/:id` | Backend scopes records to the JWT user; list reads all pages |
| `budgetService.js` | `GET/POST /budgets`, `PUT/DELETE /budgets/:id` | Backend scopes budgets to the JWT user |
| `savingsService.js` | `GET/POST /savings-goals`, `PUT/DELETE /savings-goals/:id` | Backend scopes goals to the JWT user |
| Dashboard controllers | `/dashboard/summary`, `/dashboard/monthly-trend`, `/dashboard/top-spending-categories`, `/dashboard/recent-transactions` | Available backend endpoints; current dashboard pages primarily aggregate fetched transactions and budgets in the frontend |
| `aiService.js` | `/.netlify/functions/gemini` on the frontend origin | Separate from `/api/v1`; sends financial summary and optional question |

## 8. Data mapping at the frontend boundary

The backend returns MongoDB fields and envelope shapes. Services adapt them to
the UI:

### Transactions

- `_id` becomes `id`.
- A populated `categoryId` is split into the category ID string in `categoryId`
  and the full object in `category`.
- The date is presented as `YYYY-MM-DD` for form inputs and client-side
  comparisons.
- The list request uses `page` and `limit=100`, then continues until
  `pagination.totalPages` is reached.

### Budgets

- Backend fields `month` (integer) and `year` become a `YYYY-MM` string.
- Backend `amount` is also exposed as the UI's `limit`.
- A populated `categoryId` is normalized like a transaction category.
- On writes, the service converts `YYYY-MM` and `limit` back into numeric
  `month`, `year`, and `amount`.

### Categories

- Categories are shared MongoDB records with a unique name, a type
  (`INCOME`, `EXPENSE`, or `SAVINGS`), an icon string, and an `isActive` flag.
- `getCategories()` calls `GET /categories`, which returns active records for
  user-facing selectors.
- `getAllCategories()` calls the admin-only `GET /categories/management`
  endpoint so the management screen can display inactive records and let an
  administrator reactivate them.
- Create, update, and deactivate actions persist through the category API;
  MongoDB supplies the category ID.
- A new database does not automatically receive categories. The development
  seed includes four sample categories; production administrators create the
  categories needed by their deployment.

### Savings goals

- Backend `goalName` becomes the UI's `name`.
- Backend `currentAmount` becomes the UI's `savedAmount`.
- Writes map `name` back to `goalName`.
- Linked savings transactions include `savingsGoalId`; the backend recalculates
  the goal's current amount and status.

This boundary mapping lets screens use their existing UI-friendly fields
without sending JSON Server query conventions to the backend.

## 9. Redux and local state

The Redux store in `src/store/store.js` registers four slices:

| Slice | Main state |
| --- | --- |
| `auth` | User, authenticated flag, loading, error |
| `transactions` | Transaction items, fetch/operation loading, error |
| `budgets` | Budget items, fetch/operation loading, error |
| `savings` | Savings goals, loading/operation state, error |

Transactions and budgets are shared between pages, so the dashboard, analytics,
insights, and transaction/budget pages consume common data. Form values,
selected periods, modal visibility, filters, and chart modes remain local to
their screens. The current Savings page loads and mutates goal data through its
service and component state. The savings slice remains registered with goal
thunks, but the current page does not consume that slice.

## 10. Financial calculations

The backend provides dashboard aggregation endpoints, but Dashboard, Analytics,
Insights, and Budgets currently perform many period calculations in the
frontend after fetching transactions and budgets. This is useful for flexible
period selection but means the screens need the complete transaction set.

- Dashboard and Analytics derive income, expenses, savings, and net cash flow
  from transaction types.
- Budgets derives selected-month expenses from transaction dates and compares
  them with category limits.
- Insights derives comparisons and warnings from selected-period transactions
  and budgets.
- Dashboard displays period Income, Expense, Savings, Balance, and Budget
  Remaining cards. Period balance is calculated as
  `Income - Expense - Savings`.
- Savings displays total savings transactions and linked goal progress.

The backend's `GET /budgets/utilization` currently does not filter transaction
spending by the budget's month/year. The frontend Budgets page therefore
calculates the selected period locally rather than relying on that endpoint.

## 11. AI request flow

The AI component is used by Insights and sends:

```json
{
  "financialData": {},
  "question": "Where am I overspending?"
}
```

`financialData` is the summary assembled by the page; the optional question is
user-entered or selected from a suggested prompt. In development the Vite
middleware handles `/.netlify/functions/gemini`; deployed use requires the
corresponding function endpoint. Configure `GEMINI_API_KEY` and
`GEMINI_MODEL` in the server/runtime environment. Never expose a real key as a
`VITE_` variable or commit it.

The UI displays the returned `output`, handles loading and error states, and
allows the question/result to be cleared. Treat generated output as general
information rather than professional financial advice.

## 12. Local development

### Backend

From `backend/`:

```powershell
npm install
npm run dev
```

Configure `.env` using `backend/docs/setup.md`. MongoDB must be reachable before
the API starts. Swagger is available at `http://localhost:5000/api-docs`.
`npm run seed` is destructive to the configured database and should only be
used with disposable development data.

### Frontend

From `wealthtrack/`:

```powershell
npm install
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:5000/api/v1` in `.env.development` if
the backend runs elsewhere. Vite reads environment variables at startup; restart
the dev server after changing them.

Available frontend scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Vite |
| `npm run build` | Create production assets in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## 13. Deployment and security notes

- Deploy the frontend and backend separately. Set the deployed API origin and
  `/api/v1` prefix in `VITE_API_BASE_URL`.
- Set the backend `CORS_ORIGINS` environment variable to the exact deployed
  frontend origin(s). See the [deployment guide](deployment-guide.md) for
  provider-specific steps.
- Use HTTPS for the API, protect MongoDB network access, and use a secure
  `JWT_SECRET`.
- Do not commit `.env`, `.env.development`, JWT secrets, MongoDB credentials,
  or Gemini keys.
- The localStorage JWT can be accessed by scripts running in the origin.
- Backend admin checks are required even when frontend routes are guarded.
- The AI assistant receives financial summaries; configure the function and
  its key securely for the target host.

## 14. Current technical limitations

1. The frontend profile preferences are local-only and do not update the
   backend profile or consistently control currency formatting.
2. Several pages calculate summaries client-side rather than using the
   dedicated dashboard aggregation endpoints.
3. The backend npm test script is a placeholder; there is no configured
   backend test suite. Frontend lint may report existing issues outside the
   API integration code.
