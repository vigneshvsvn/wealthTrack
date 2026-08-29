# WealthTrack

**Track Today. Save Tomorrow. Build Wealth.**

WealthTrack is a responsive personal finance management app built with React, Redux Toolkit, Axios, JSON Server, and Gemini AI. It helps users manage income, expenses, category budgets, savings goals, analytics, rule-based financial insights, and AI-assisted finance summaries. The app also includes protected routes and admin-only screens for user and category management.

This version is a frontend project backed by `db.json`. It is designed so the mock API can later be replaced by a real Node.js, Express, MongoDB, and JWT backend with minimal frontend changes.

## Features

- Public home page with login and signup navigation
- User signup with duplicate email validation
- User login with active/inactive account check
- Protected application routes after login
- Role-based admin route using `RoleGuard`
- Dashboard with income, expense, savings, recent activity, and finance summary
- Transactions CRUD for income, expense, and savings records
- Transaction filtering by search, type, category, and date
- Budget CRUD by category and month
- Budget utilization, remaining amount, warning, and overspending indicators
- Savings goal CRUD with savings contribution tracking
- Analytics for monthly/yearly finance views
- Rule-based insights from transactions and budgets
- WealthTrack AI assistant powered by a local Netlify-style Gemini function
- Admin dashboard with user, category, and activity management components
- Central Axios client using environment-based API URL
- Redux Toolkit store for auth, transactions, budgets, and savings state

## Tech Stack

| Area | Technology |
| --- | --- |
| Build tool | Vite |
| UI library | React 19 |
| Language | JavaScript / JSX |
| Routing | React Router DOM |
| State management | Redux Toolkit + React Redux |
| HTTP client | Axios |
| Mock API | JSON Server |
| Data source | `db.json` |
| AI | Google Gemini via `@google/genai` |
| Local AI route | Vite middleware for `/.netlify/functions/gemini` |
| Styling | Tailwind CSS + custom CSS |
| Icons | React Icons |
| Linting | ESLint |

Important project rule: all HTTP calls must use Axios through `src/api/axiosClient.js`. Do not use `fetch()`.

## Project Structure

```text
wealthtrack/
|-- public/
|   |-- favicon.svg
|   `-- icons.svg
|-- src/
|   |-- api/
|   |   `-- axiosClient.js
|   |-- app/
|   |   |-- App.jsx
|   |   `-- routes.jsx
|   |-- assets/
|   |   `-- hero.png
|   |-- components/
|   |   |-- admin/
|   |   |-- ai/
|   |   |-- common/
|   |   |-- layout/
|   |   `-- transactions/
|   |-- config/
|   |   `-- appConfig.js
|   |-- features/
|   |   |-- ai/
|   |   |-- auth/
|   |   |-- budgets/
|   |   |-- savings/
|   |   `-- transactions/
|   |-- netlify/
|   |   `-- functions/
|   |       `-- gemini.mjs
|   |-- pages/
|   |-- store/
|   |   `-- store.js
|   |-- index.css
|   `-- main.jsx
|-- db.json
|-- package.json
|-- vite.config.js
`-- README.md
```

## Setup From Git Clone

Use these steps after cloning or downloading the project from GitHub.

### 1. Install Prerequisites

Install Node.js before running the app. Recommended:

```text
Node.js 20 or later
npm 10 or later
```

Check your installed versions:

```bash
node -v
npm -v
```

### 2. Open The Project Folder

If the repository contains the `wealthtrack` folder, move into it:

```bash
cd wealthtrack
```

If you cloned directly into the app folder, run all commands from that folder, where `package.json` is located.

### 3. Install Dependencies

Install all frontend, JSON Server, and Gemini SDK dependencies:

```bash
npm install
```

### 4. Create Local Environment File

Create a file named:

```text
.env.development
```

Place it in the `wealthtrack` folder beside `package.json`.

Add these values:

```env
VITE_API_BASE_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.6-flash
```

Replace `your_gemini_api_key` with your own Gemini API key. Keep this file private. It is intentionally ignored by Git and should not be pushed.

`.env.example` is only a template for other developers. Do not put a real API key in `.env.example`.

### 5. Start The Mock API

Open the first terminal and run:

```bash
npm run api
```

This starts JSON Server on:

```text
http://localhost:3000
```

Keep this terminal running.

### 6. Start The React App

Open a second terminal in the same `wealthtrack` folder and run:

```bash
npm run dev
```

This starts Vite on:

```text
http://localhost:5173
```

Open that URL in the browser.

### 7. Test Login

Use the demo user:

```text
Email: vignesh@example.com
Password: Password@123
```

Or use the demo admin:

```text
Email: admin@wealthtrack.com
Password: Admin@123
```

### 8. Test AI

Open:

```text
http://localhost:5173/insights
```

Ask a question in the WealthTrack AI box.

For local development, you do not need to run `netlify dev`. Vite serves the Gemini function through a development middleware at:

```text
http://localhost:5173/.netlify/functions/gemini
```

Keep `npm run api` and `npm run dev` running in separate terminals.

### 9. Common Setup Issues

| Problem | What To Check |
| --- | --- |
| Login fails | Confirm `npm run api` is running on port `3000` |
| API calls return 404 | Confirm `VITE_API_BASE_URL=http://localhost:3000` |
| AI says service is not configured | Confirm `GEMINI_API_KEY` exists in `.env.development` |
| AI model not found | Confirm `GEMINI_MODEL=gemini-3.6-flash` |
| Env changes do not apply | Stop and restart `npm run dev` |
| Port already in use | Stop the old process or change the port configuration |

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run api` | Starts JSON Server on port `3000` using `db.json` |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint |

## Demo Accounts

The seed data in `db.json` includes these accounts:

| Role | Email | Password | Status |
| --- | --- | --- | --- |
| User | `vignesh@example.com` | `Password@123` | ACTIVE |
| Admin | `admin@wealthtrack.com` | `Admin@123` | ACTIVE |

There is also an inactive sample user in `db.json` to test inactive-account handling.

## Screenshots

Add screenshots in a `screenshots/` folder and update the paths below after capturing the app.

| Screen | Preview |
| --- | --- |
| Home | `screenshots/home.png` |
| Login | `screenshots/login.png` |
| Dashboard | `screenshots/dashboard.png` |
| Transactions | `screenshots/transactions.png` |
| Budgets | `screenshots/budgets.png` |
| Savings | `screenshots/savings.png` |
| Analytics | `screenshots/analytics.png` |
| Insights | `screenshots/insights.png` |
| Admin Dashboard | `screenshots/admin-dashboard.png` |

Example Markdown after adding images:

```md
![Dashboard](screenshots/dashboard.png)
```

## Demo User Journey

Use this flow when presenting or testing the project:

1. Start the API with `npm run api`.
2. Start the frontend with `npm run dev`.
3. Open the app and log in as `vignesh@example.com`.
4. Review the dashboard financial summary.
5. Add an income transaction.
6. Add an expense transaction.
7. Create or update a category budget.
8. Add a savings goal or contribution.
9. Open Analytics to review monthly/yearly charts and category breakdowns.
10. Open Insights to view rule-based financial suggestions and ask WealthTrack AI for a Gemini-generated analysis.
11. Log out and log in as `admin@wealthtrack.com`.
12. Open `/admin` and review admin-only management screens.

## How The App Works

```mermaid
flowchart TD
    A[Open WealthTrack] --> B{Route type}
    B -->|Public| C[Home / Login / Signup]
    B -->|Protected| D[ProtectedRoute]

    D --> E{Authenticated?}
    E -->|No| F[Redirect to Login]
    E -->|Yes| G[AppLayout]

    G --> H{Requested page}
    H --> I[Dashboard]
    H --> J[Transactions]
    H --> K[Budgets]
    H --> L[Savings]
    H --> M[Insights]
    H --> N[Analytics]
    H --> O[Profile]
    H --> P[Admin Route]

    P --> Q[RoleGuard]
    Q --> R{Role is ADMIN?}
    R -->|No| S[Access Denied / Redirect]
    R -->|Yes| T[Admin Dashboard]
```

## Request And State Flow

```mermaid
flowchart LR
    UI[React Pages and Components] --> DISPATCH[Redux Actions / Thunks]
    DISPATCH --> SLICE[Redux Slices]
    DISPATCH --> SERVICE[Feature Services]
    SERVICE --> AXIOS[Central Axios Client]
    AXIOS --> API[JSON Server REST API]
    API --> DB[(db.json)]
    DB --> API
    API --> AXIOS
    AXIOS --> SERVICE
    SERVICE --> SLICE
    SLICE --> STORE[Redux Store]
    STORE --> UI
```

The UI does not call the API directly. Pages dispatch Redux actions or call feature services. Services use the shared Axios client, and Redux updates the UI with loading, success, and error state.

## Folder Responsibilities

| Folder | Responsibility |
| --- | --- |
| `src/api` | Shared Axios configuration and API base URL handling |
| `src/app` | App root and route definitions |
| `src/components` | Reusable UI pieces grouped by domain |
| `src/components/common` | Route guards and shared app-level helpers |
| `src/components/layout` | Header, sidebar, and authenticated layout shell |
| `src/config` | App constants such as name, tagline, currency, and version |
| `src/features` | Feature state slices and API service functions |
| `src/pages` | Route-level screens |
| `src/store` | Redux store configuration |
| `public` | Static assets served by Vite |

## Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Login as Login.jsx
    participant Auth as authSlice
    participant Service as authService
    participant Axios as axiosClient
    participant API as JSON Server
    participant DB as db.json

    User->>Login: Enters email and password
    Login->>Auth: loginStart()
    Login->>Service: loginUser(email, password)
    Service->>Axios: GET /users?email=...&password=...
    Axios->>API: Request matching user
    API->>DB: Search users
    DB-->>API: Matching user list
    API-->>Axios: Response
    Axios-->>Service: User data
    Service-->>Login: Active user or error
    Login->>Auth: loginSuccess(user) or loginFailure(error)
    Auth-->>Login: Update auth state
    Login-->>User: Redirect to dashboard or show message
```

Current authentication is mock authentication through JSON Server. Passwords are stored as plain text only for local mini-project use. A production backend must use password hashing, server-side authorization, and token-based sessions.

## Transaction Flow

```mermaid
flowchart TD
    A[User opens Transactions] --> B[Read logged-in user id]
    B --> C[dispatch fetchTransactions userId]
    C --> D[GET /transactions?userId=userId]
    D --> E[Store transactions in Redux]
    E --> F[Render table/list and summary]

    F --> G{User action}
    G -->|Add| H[POST /transactions]
    G -->|Edit| I[PUT /transactions/:id]
    G -->|Delete| J[DELETE /transactions/:id]
    G -->|Filter| K[Apply local filters]

    H --> L[Update Redux items]
    I --> L
    J --> L
    K --> F
    L --> F
```

Transactions are associated with a `userId`, so each user sees their own financial records.

## Budget Flow

```mermaid
flowchart TD
    A[User opens Budgets] --> B[Fetch user budgets]
    B --> C[GET /budgets?userId=userId]
    C --> D[Load categories]
    D --> E[Compare budget limits with expenses]
    E --> F[Calculate utilization]
    F --> G{Usage percentage}
    G -->|Below 80| H[Healthy]
    G -->|80 to 99| I[Warning]
    G -->|100 or more| J[Overspent]

    K[Create / Update / Delete Budget] --> L[POST / PUT / DELETE budgets]
    L --> M[Redux budget state updates]
    M --> E
```

Budget records use `categoryId`, `month`, `limit`, and `userId`. Analytics and insights compare those limits with expense transactions for the selected period.

## Savings Flow

```mermaid
flowchart TD
    A[User opens Savings] --> B[Fetch savings goals]
    A --> C[Fetch savings contributions]
    B --> D[GET /savingsGoals?userId=userId]
    C --> E[GET /savingsContributions?userId=userId]

    D --> F[Render goals]
    E --> F

    F --> G{User action}
    G -->|Create goal| H[POST /savingsGoals]
    G -->|Edit goal| I[PATCH /savingsGoals/:id]
    G -->|Delete goal| J[DELETE /savingsGoals/:id]
    G -->|Add contribution| K[POST /savingsContributions]

    H --> L[Update savings Redux state]
    I --> L
    J --> L
    K --> L
    L --> M[Recalculate goal progress]
    M --> F
```

Savings goals track `targetAmount`, `currentAmount`, `targetDate`, and `status`. Contributions are stored separately in `savingsContributions`.

## Analytics And Insights Flow

```mermaid
flowchart LR
    T[Transactions] --> A[Analytics calculations]
    B[Budgets] --> A
    C[Categories] --> A
    A --> M[Metrics]
    A --> C1[Category breakdown]
    A --> T1[Monthly / yearly trends]
    A --> BU[Budget utilization]
    M --> I[Rule-based insights]
    C1 --> I
    T1 --> I
    BU --> I
    A --> AI[AI financial data payload]
    AI --> G[Gemini Netlify function]
    G --> AIA[WealthTrack AI response]
    I --> UI[Insights page]
    AIA --> UI
    A --> UI2[Analytics page]
```

The insights page combines rule-based insights with the WealthTrack AI assistant. Rule-based cards are derived from spending ratio, savings rate, top categories, period comparison, and budget utilization. The AI assistant sends the selected period's summarized financial data to `src/netlify/functions/gemini.mjs` and returns a concise Gemini-generated analysis.

### AI Integration

WealthTrack AI is available on the Insights page. It does not send raw user credentials or the full database to Gemini. Instead, the Insights page builds a summarized financial payload for the selected month or year and sends only that summary plus the user's question.

#### AI Architecture

```mermaid
flowchart TD
    U[User asks a question] --> C[AIFinancialAssistant.jsx]
    C --> S[generateFinancialInsight in aiService.js]
    S --> E{Environment}
    E -->|Development| V[Vite origin localhost:5173]
    E -->|Production| N[Netlify function path]
    V --> M[Vite middleware in vite.config.js]
    M --> F[gemini.mjs]
    N --> F
    F --> P[Validate method, API key, and payload]
    P --> G[Google Gemini API]
    G --> R[AI text response]
    R --> C
    C --> UI[Scrollable AI answer panel]
```

#### Request Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as AIFinancialAssistant.jsx
    participant Service as aiService.js
    participant Vite as Vite middleware
    participant Fn as gemini.mjs
    participant Gemini as Gemini API

    User->>UI: Enters question and clicks Ask AI
    UI->>Service: generateFinancialInsight financialData, question
    Service->>Vite: POST /.netlify/functions/gemini
    Vite->>Fn: Execute local Netlify-style function
    Fn->>Fn: Validate POST body and env variables
    Fn->>Gemini: generateContent with prompt
    Gemini-->>Fn: Text response
    Fn-->>Service: JSON response
    Service-->>UI: success, model, output
    UI-->>User: Displays AI analysis
```

#### Main Files

| File | Responsibility |
| --- | --- |
| `src/components/ai/AIFinancialAssistant.jsx` | Renders the AI question box, quick prompts, loading state, errors, and response panel |
| `src/features/ai/aiService.js` | Sends the AI request through Axios |
| `src/netlify/functions/gemini.mjs` | Builds the prompt and calls Gemini |
| `vite.config.js` | Runs a local middleware for `/.netlify/functions/gemini` during `npm run dev` |
| `.env.development` | Stores local API and Gemini configuration |

#### Local Endpoint Behavior

The app uses this endpoint for AI:

```text
/.netlify/functions/gemini
```

During development, `VITE_API_BASE_URL` points Axios to JSON Server on port `3000` for normal app data. The AI endpoint is different, so `aiService.js` sends AI requests to the Vite origin:

```text
http://localhost:5173/.netlify/functions/gemini
```

That prevents the AI request from going to:

```text
http://localhost:3000/.netlify/functions/gemini
```

because JSON Server does not know that route.

#### Environment Variables

Create `wealthtrack/.env.development`:

```env
VITE_API_BASE_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.6-flash
```

| Variable | Used By | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Browser/Vite app | Base URL for JSON Server API requests |
| `GEMINI_API_KEY` | Local function/server runtime | Authenticates the Gemini API request |
| `GEMINI_MODEL` | Local function/server runtime | Selects the Gemini model |

Do not expose a real Gemini key in screenshots, commits, or public repositories.

#### Request Payload

`AIFinancialAssistant.jsx` calls `generateFinancialInsight` with this shape:

```js
generateFinancialInsight({
  financialData,
  question: question.trim(),
});
```

The POST body sent to the function looks like this:

```json
{
  "financialData": {
    "userId": "USR001",
    "period": {
      "type": "monthly",
      "label": "August 2026"
    },
    "income": {
      "amount": 91000,
      "transactionCount": 2
    },
    "expenses": {
      "amount": 28220,
      "transactionCount": 8,
      "ratio": 31
    },
    "savings": {
      "amount": 2000,
      "transactionCount": 1,
      "rate": 2.2
    },
    "cashFlow": {
      "net": 62780,
      "afterSavings": 60780
    },
    "budget": {
      "total": 25000,
      "spent": 28220,
      "remaining": -3220,
      "utilization": 112.9
    },
    "topExpenseCategory": {
      "name": "Housing",
      "amount": 12500,
      "percentage": 44.3
    },
    "budgetWarnings": {
      "overBudget": [
        {
          "category": "Transport",
          "budget": 3000,
          "spent": 3750,
          "utilization": 125
        }
      ],
      "nearBudget": []
    }
  },
  "question": "How can I improve my savings?"
}
```

The exact numbers change based on the selected month/year and the data in `db.json`.

#### Prompt Rules

The Netlify-style function builds a prompt that tells Gemini to:

- Use only the supplied financial data
- Avoid inventing transactions, amounts, categories, budgets, or goals
- Keep values consistent with WealthTrack calculations
- Explain the analysis in simple language
- Avoid financial-product, stock, or investment recommendations
- Format INR amounts using Indian Rupee style
- Return these sections:
  - Financial Summary
  - What Is Going Well
  - What Needs Attention
  - Savings / Budget Observation
  - Recommended Next Action

#### Success Response

When Gemini returns text successfully, the function responds with:

```json
{
  "success": true,
  "model": "gemini-3.6-flash",
  "output": "1. Financial Summary\n..."
}
```

The UI displays `output` in a scrollable answer panel. Long AI responses are allowed up to the function's `maxOutputTokens` setting and the frontend request uses a `60000ms` timeout.

#### Error Handling

The function returns JSON error messages for common failures:

| Status | Cause |
| --- | --- |
| `400` | Invalid JSON body or missing `financialData` |
| `405` | Request method is not `POST` |
| `500` | Missing Gemini key or Gemini API failure |
| `502` | Gemini returned an empty response |

In development, Gemini API errors include the real error message to make debugging easier. In production, the error message stays generic.

#### Running AI Locally

Use two terminals:

```bash
npm run api
```

```bash
npm run dev
```

Then open:

```text
http://localhost:5173/insights
```

`netlify dev` is not required for local AI testing because Vite executes the local function through middleware.

## Data Model

### User

```json
{
  "id": "USR001",
  "firstName": "Vigneshkumar",
  "lastName": "Gnanasekaran",
  "email": "vignesh@example.com",
  "password": "Password@123",
  "role": "USER",
  "status": "ACTIVE",
  "currency": "INR",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

### Category

```json
{
  "id": "CAT001",
  "name": "Food",
  "type": "EXPENSE",
  "icon": "Utensils",
  "isActive": true
}
```

### Transaction

```json
{
  "id": "TXN001",
  "userId": "USR001",
  "type": "INCOME",
  "amount": 85000,
  "categoryId": "CAT011",
  "date": "2026-08-01",
  "note": "Monthly Salary",
  "createdAt": "2026-08-01T09:00:00Z"
}
```

### Budget

```json
{
  "id": "BDG001",
  "userId": "USR001",
  "categoryId": "CAT001",
  "month": "2026-08",
  "limit": 5000
}
```

### Savings Goal

```json
{
  "id": "GOAL001",
  "userId": "USR001",
  "name": "Emergency Fund",
  "targetAmount": 200000,
  "currentAmount": 75000,
  "targetDate": "2027-12-31",
  "status": "ACTIVE",
  "createdAt": "2026-01-10T10:00:00Z"
}
```

### Savings Contribution

```json
{
  "id": "xj2iXSutkK0",
  "userId": "USR001",
  "goalId": "GOAL001",
  "savingsGoalId": "GOAL001",
  "transactionId": "pEsm7EbvcJ0",
  "amount": 2000,
  "date": "2026-08-22",
  "note": "Saving for Emergency Fund",
  "createdAt": "2026-08-23T12:10:03.884Z"
}
```

## Main Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Home page |
| `/login` | Public | Login page |
| `/signup` | Public | Signup page |
| `/dashboard` | Authenticated | Finance overview |
| `/transactions` | Authenticated | Transaction CRUD and filtering |
| `/budgets` | Authenticated | Budget CRUD and progress |
| `/savings` | Authenticated | Savings goals and contributions |
| `/insights` | Authenticated | Rule-based financial insights |
| `/analytics` | Authenticated | Monthly/yearly analytics |
| `/profile` | Authenticated | User profile |
| `/admin` | Admin only | Admin dashboard |
| `*` | Any | Not found page |

## Redux State

The store is configured in `src/store/store.js`.

| Slice | File | Main state |
| --- | --- | --- |
| `auth` | `src/features/auth/authSlice.js` | `user`, `isAuthenticated`, `loading`, `error` |
| `transactions` | `src/features/transactions/transactionSlice.js` | `items`, `loading`, `operationLoading`, `error` |
| `budgets` | `src/features/budgets/budgetSlice.js` | `budgets`, `loading`, `operationLoading`, `error` |
| `savings` | `src/features/savings/savingsSlice.js` | `savingsGoals`, `savingsContributions`, `loading`, `operationLoading`, `error` |

## API Endpoints Used

| Resource | Endpoints |
| --- | --- |
| Users | `GET /users`, `GET /users?email=...&password=...`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id` |
| Categories | `GET /categories` |
| Transactions | `GET /transactions?userId=...`, `POST /transactions`, `PUT /transactions/:id`, `DELETE /transactions/:id` |
| Budgets | `GET /budgets?userId=...`, `POST /budgets`, `PUT /budgets/:id`, `DELETE /budgets/:id` |
| Savings goals | `GET /savingsGoals?userId=...`, `POST /savingsGoals`, `PATCH /savingsGoals/:id`, `DELETE /savingsGoals/:id` |
| Savings contributions | `GET /savingsContributions?userId=...`, `POST /savingsContributions`, `DELETE /savingsContributions/:id` |

## Project Requirement Mapping

| Requirement | WealthTrack Implementation |
| --- | --- |
| Authentication | Login, signup, validation, inactive account handling, `authSlice` |
| Protected routes | `ProtectedRoute` wraps authenticated pages |
| Role-based access | `RoleGuard` protects the `/admin` route |
| CRUD operations | Transactions, budgets, savings goals, and admin data actions |
| State management | Redux Toolkit slices for auth, transactions, budgets, and savings |
| API integration | Axios services calling JSON Server endpoints |
| Dashboard | Financial summary, recent activity, and user-specific finance data |
| Filtering | Transaction search, category, type, and date filters |
| Budget planner | Category-wise monthly budgets and utilization status |
| Savings goals | Goal creation, progress tracking, and contributions |
| Analytics | Monthly/yearly views, category breakdown, trends, and metrics |
| Insights | Rule-based spending, savings, and budget insights |
| Admin module | Admin dashboard, user management, category management, activity view |
| Responsive UI | Tailwind/custom CSS layout for desktop and smaller screens |
| Future scalability | Central Axios client and feature-based architecture |

## Build

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The production output is generated in:

```text
dist/
```

Before building for deployment, set `VITE_API_BASE_URL` to the deployed API URL. For local-only demo, keep:

```env
VITE_API_BASE_URL=http://localhost:3000
```

For hosted deployment, use a real hosted API URL, for example:

```env
VITE_API_BASE_URL=https://your-wealthtrack-api.example.com
```

Important: Netlify and GitHub Pages are static hosting platforms. They can host the React app, but they cannot run `json-server` from `db.json` as a backend. For a live deployed app, host the API separately using a service such as Render, Railway, Cyclic, Glitch, or a custom Express backend.

## Deploy To Netlify

### Option 1: Deploy From Netlify Dashboard

1. Push the project to GitHub.
2. Open Netlify and choose **Add new site**.
3. Select **Import an existing project**.
4. Connect the GitHub repository.
5. Use these build settings:

```text
Base directory: wealthtrack
Build command: npm run build
Publish directory: wealthtrack/dist
```

If the repository root is already `wealthtrack`, use:

```text
Build command: npm run build
Publish directory: dist
```

6. Add environment variables in Netlify:

```env
VITE_API_BASE_URL=https://your-deployed-api-url
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.6-flash
```

7. Deploy the site.

### Option 2: Deploy With Netlify CLI

Install the Netlify CLI:

```bash
npm install -g netlify-cli
```

Login:

```bash
netlify login
```

Build the app:

```bash
npm run build
```

Deploy a preview:

```bash
netlify deploy --dir=dist
```

Deploy to production:

```bash
netlify deploy --prod --dir=dist
```

### Netlify SPA Redirect

Because this app uses React Router, direct refreshes on routes such as `/dashboard` need an SPA fallback. Create this file:

```text
public/_redirects
```

Add:

```text
/* /index.html 200
```

## Deploy To GitHub Pages

GitHub Pages can host the Vite frontend as a static site. The JSON Server API still needs to be hosted separately.

### 1. Set Vite Base Path

If deploying to:

```text
https://USERNAME.github.io/REPOSITORY_NAME/
```

update `vite.config.js`:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/REPOSITORY_NAME/",
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      ignored: ["**/db.json"],
    },
  },
});
```

For a custom domain or root deployment, keep:

```js
base: "/"
```

### 2. Install gh-pages

```bash
npm install --save-dev gh-pages
```

### 3. Add Deploy Scripts

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

Keep the existing scripts and only add `predeploy` and `deploy`.

### 4. Configure Environment

Create a production environment file:

```text
.env.production
```

Add the deployed backend URL:

```env
VITE_API_BASE_URL=https://your-deployed-api-url
```

### 5. Deploy

```bash
npm run deploy
```

Then open the repository settings on GitHub:

1. Go to **Settings**.
2. Open **Pages**.
3. Select the `gh-pages` branch.
4. Save and wait for GitHub Pages to publish.

## Deploying The Mock API

For a live demo, the frontend needs an API URL that is reachable on the internet. Since this project currently uses `json-server`, one simple approach is to deploy a small JSON Server service separately.

Typical API deployment steps:

1. Create a separate backend/API repository or deployment folder.
2. Include `db.json`.
3. Install `json-server`.
4. Add a start command similar to:

```bash
json-server db.json --host 0.0.0.0 --port $PORT
```

5. Deploy that service to Render, Railway, or another Node-capable host.
6. Copy the deployed API URL.
7. Set `VITE_API_BASE_URL` in Netlify or GitHub Pages build settings.

For production, replace this mock API with Express, MongoDB, password hashing, JWT authentication, validation, and backend RBAC.

## Current Limitations

- Authentication is simulated with JSON Server queries.
- Passwords are stored in plain text in `db.json` for local demo only.
- JSON Server does not provide real backend security.
- Role checks are enforced in the frontend for routing/demo purposes.
- Data persistence is local to `db.json`.
- JSON Server data is local mock data; AI analysis is generated from the summarized data sent to Gemini.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Login does not work | Make sure `npm run api` is running on port `3000` |
| API requests fail | Check `VITE_API_BASE_URL` in `.env.development` |
| AI request fails | Check `GEMINI_API_KEY`, `GEMINI_MODEL`, and the terminal running `npm run dev` |
| AI response times out | The AI request has a longer timeout than normal API calls, but slow model responses can still take several seconds |
| Port `3000` is already in use | Stop the existing process or change the API port and update `VITE_API_BASE_URL` |
| Page refresh shows 404 after deployment | Add Netlify `_redirects` or configure SPA fallback on the host |
| GitHub Pages assets do not load | Set the correct `base` value in `vite.config.js` |
| User cannot access `/admin` | Log in with an account whose `role` is `ADMIN` |
| Inactive user cannot log in | This is expected; users with `status: "INACTIVE"` are blocked |
| Build cannot connect to API | Use a deployed API URL, not `localhost`, for production builds |

## Future Backend Migration

The frontend is already organized around services and a central Axios client. A future backend can replace JSON Server while keeping most UI and Redux code stable.

```mermaid
flowchart TD
    A[Current React App] --> B[Redux Toolkit]
    B --> C[Feature Services]
    C --> D[Axios Client]
    D --> E[Today: JSON Server]
    E --> F[(db.json)]

    D --> G[Future: Express API]
    G --> H[JWT Auth Middleware]
    G --> I[RBAC Middleware]
    G --> J[(MongoDB)]
```

Expected future changes:

- Replace mock auth with `/auth/login` and `/auth/signup`
- Store JWT securely and attach it through Axios interceptors
- Enforce authorization on the backend
- Hash passwords before saving users
- Move validation and business rules to API endpoints
- Replace `db.json` persistence with MongoDB collections

## Quality Checklist

- Run the app with both `npm run api` and `npm run dev`
- Test login with the user and admin demo accounts
- Confirm inactive users cannot log in
- Add, edit, and delete transactions
- Add, edit, and delete budgets
- Add savings goals and contributions
- Check dashboard totals after data changes
- Check analytics monthly and yearly modes
- Check admin route with admin and non-admin users
- Run `npm run lint`
- Run `npm run build`

## Project Status

| Area | Status |
| --- | --- |
| React + Vite setup | Complete |
| Routing | Complete |
| Protected routes | Complete |
| Role guard | Complete |
| Auth flow | Complete for mock API |
| Transactions | Complete |
| Budgets | Complete |
| Savings goals | Complete |
| Analytics | Complete |
| Rule-based insights | Complete |
| Admin screens | Implemented |
| Production backend | Planned |
| JWT authentication | Planned |
| MongoDB persistence | Planned |

## Final Note

WealthTrack is currently a complete mini-project finance dashboard backed by JSON Server. The codebase keeps API access centralized through Axios and separates feature logic into Redux slices and services, making it ready for a real backend migration later.
