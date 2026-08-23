WealthTrack 💰
> **Track Today. Save Tomorrow. Build Wealth.**
WealthTrack is a responsive personal finance and budget management application designed to help users track income and expenses, control budgets, build saving habits, and understand their financial behaviour.
This project is intentionally being built as a mini project with production-minded architecture. The current version uses a JSON REST API for simplicity, while the architecture is designed so that a future migration to Node.js + Express + MongoDB + JWT can happen with minimal frontend changes.
---
1. Project Vision
WealthTrack is more than an expense tracker.
The product journey is:
Earn → Track → Control → Save → Invest → Build Wealth
The application should motivate users to start financial discipline early by making savings, goals, progress, and positive financial behaviour visible.
Core goals
Track income and expenses
Categorise transactions
Create monthly category budgets
Monitor budget utilisation
Detect overspending
Build savings goals
Track saving habits and streaks
Analyse spending patterns
Generate personalised spending insights
Provide role-based access
Keep the architecture ready for a future backend and MongoDB migration
---
2. Current Technology Stack
Area	Technology
Frontend	Vite + React
Language	JavaScript / JSX
Routing	React Router DOM
State Management	Redux Toolkit
HTTP Client	Axios only
Current API	JSON REST API / JSON Server
Current Data Store	`db.json`
Charts	Recharts
UI	Bootstrap + custom CSS
Authentication	Mock/API-based authentication for current mini project
Authorization	Role-based access
Future Backend	Node.js + Express
Future Database	MongoDB
Future Authentication	JWT
Version Control	Git + GitHub
Deployment	Vercel / Netlify initially
Important rule
> **Do not use `fetch()` anywhere in this project. All HTTP communication must go through Axios.**
---
3. Product Modules
Public
Login
Signup
User
Dashboard
Transactions
Budgets
Savings Goals
AI Insights
Analytics
Profile & Settings
Admin
Admin Dashboard
User Management
Category Management
Budget Rule Management
System Configuration
---
4. Application Flow
```mermaid
flowchart TD
    A[Open WealthTrack] --> B{Authenticated?}

    B -- No --> C[Login / Signup]
    C --> D[Validate Credentials]
    D --> E{Valid User?}

    E -- No --> C
    E -- Yes --> F[Create / Restore Session]

    B -- Yes --> G[Load User Context]
    F --> G

    G --> H{Role}

    H -- USER --> I[User Dashboard]
    H -- ADMIN --> J[Admin Dashboard]

    I --> K[Transactions]
    I --> L[Budgets]
    I --> M[Savings Goals]
    I --> N[Insights]
    I --> O[Analytics]
    I --> P[Profile]

    K --> Q[Create / Read / Update / Delete]
    L --> R[Set Category Budgets]
    M --> S[Track Goal Progress]
    N --> T[Analyse Financial Behaviour]
    O --> U[Generate Charts & Metrics]

    Q --> V[Update Redux Store]
    R --> V
    S --> V

    V --> W[Dashboard Recalculation]
    W --> I
```
---
5. High-Level Architecture
The frontend must not depend directly on JSON Server implementation details.
Current architecture
```mermaid
flowchart LR
    UI[React UI] --> ROUTER[React Router]
    UI --> REDUX[Redux Toolkit]

    REDUX --> SERVICE[Feature Services]
    SERVICE --> REPO[Repository Layer]
    REPO --> AXIOS[Axios Client]
    AXIOS --> API[JSON REST API]
    API --> JSONDB[(db.json / JSON Server)]

    CONFIG[Central Configuration] --> UI
    CONFIG --> SERVICE
    CONFIG --> REPO
```
Future architecture
```mermaid
flowchart LR
    UI[React UI] --> REDUX[Redux Toolkit]
    REDUX --> SERVICE[Feature Services]
    SERVICE --> REPO[Repository Layer]
    REPO --> AXIOS[Axios Client]

    AXIOS --> EXPRESS[Node.js + Express API]
    EXPRESS --> AUTH[JWT Authentication]
    EXPRESS --> RBAC[Role Authorization]
    EXPRESS --> MONGO[(MongoDB)]

    CONFIG[Central Configuration] --> UI
    CONFIG --> SERVICE
```
Migration principle
The following layers should remain stable:
```text
React Components
      ↓
Redux
      ↓
Services
      ↓
Repositories
      ↓
Axios
```
Only the backend/data source should change:
```text
Today:
Axios → JSON Server → db.json

Future:
Axios → Express → MongoDB
```
---
6. Why Repository + Service Layers?
Avoid
```text
Dashboard.jsx
    ↓
axios.get("http://localhost:3000/transactions")
```
This tightly couples UI code to the current API.
Prefer
```text
Dashboard
   ↓
Redux
   ↓
Transaction Service
   ↓
Transaction Repository
   ↓
Axios
```
This allows us to replace:
```text
JsonTransactionRepository
```
with:
```text
MongoTransactionRepository
```
or change the backend API without rewriting the UI.
---
7. Axios Architecture
All HTTP requests must use the central Axios client.
```text
src/
└── api/
    └── axiosClient.js
```
Responsibilities:
Base URL configuration
Timeout
Common headers
Future JWT request interceptor
Future 401 response handling
Central API error handling
Environment configuration
`.env.development`
```env
VITE_API_BASE_URL=http://localhost:3000
```
Future production:
```env
VITE_API_BASE_URL=https://api.wealthtrack.example
```
No API URLs should be hardcoded inside React components.
---
8. Authentication Strategy
Current mini project
Authentication is simulated using the JSON API.
```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant A as Auth Redux
    participant S as Auth Service
    participant X as Axios
    participant J as JSON API

    U->>R: Enter email/password
    R->>A: dispatch(login)
    A->>S: loginUser(credentials)
    S->>X: POST /users / authentication request
    X->>J: Request
    J-->>X: User data / error
    X-->>S: Response
    S-->>A: Authentication result
    A-->>R: Update auth state
    R-->>U: Redirect to Dashboard
```
Future JWT flow
```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant A as Auth Redux
    participant X as Axios
    participant E as Express
    participant M as MongoDB

    U->>R: Login
    R->>A: dispatch(login)
    A->>X: POST /api/auth/login
    X->>E: Credentials
    E->>M: Find user
    M-->>E: User
    E-->>X: JWT + user
    X-->>A: Store auth state
    A-->>R: Authenticated

    R->>X: Protected API request
    X->>E: Bearer JWT
    E->>E: Verify JWT
    E->>M: Query user data
    M-->>E: Data
    E-->>X: Response
    X-->>R: Update UI
```
Future JWT compatibility
The frontend should already have:
`authSlice`
`authService`
`sessionManager`
`ProtectedRoute`
`RoleGuard`
Central Axios client
The actual JWT implementation can be added when the backend is introduced.
---
9. Role-Based Access Control
Initial roles
```text
USER
ADMIN
```
Future roles
```text
SUPER_ADMIN
ADMIN
ADVISOR
USER
```
User access
```text
Dashboard
Transactions
Budgets
Savings Goals
Insights
Analytics
Profile
```
Admin access
```text
Admin Dashboard
Users
Categories
Budget Rules
System Settings
```
Authorization flow
```mermaid
flowchart TD
    A[Protected Route] --> B{Authenticated?}

    B -- No --> C[Redirect to Login]
    B -- Yes --> D[Read User Role]

    D --> E{Role Allowed?}

    E -- No --> F[Access Denied]
    E -- Yes --> G[Render Page]
```
> Current frontend role checks are for application flow and demonstration. Real security must be enforced by the future backend using JWT and authorization middleware.
---
10. Data Model
The current JSON structure should be designed with future MongoDB migration in mind.
User
```json
{
  "id": "USR001",
  "firstName": "Alex",
  "lastName": "Johnson",
  "email": "alex@example.com",
  "password": "demo-password",
  "role": "USER",
  "status": "ACTIVE",
  "createdAt": "2026-08-16T10:00:00Z"
}
```
> Passwords are plain text only because this is a local mock API. This must **never** be used in a production application.
Transaction
```json
{
  "id": "TXN001",
  "userId": "USR001",
  "type": "EXPENSE",
  "amount": 850,
  "categoryId": "CAT001",
  "date": "2026-08-16",
  "note": "Grocery Shopping",
  "createdAt": "2026-08-16T10:00:00Z"
}
```
Budget
```json
{
  "id": "BDG001",
  "userId": "USR001",
  "categoryId": "CAT001",
  "month": "2026-08",
  "limit": 8000
}
```
Savings Goal
```json
{
  "id": "GOAL001",
  "userId": "USR001",
  "name": "Emergency Fund",
  "targetAmount": 100000,
  "currentAmount": 45000,
  "targetDate": "2027-12-31",
  "status": "ACTIVE"
}
```
Category
```json
{
  "id": "CAT001",
  "name": "Food",
  "type": "EXPENSE",
  "icon": "utensils",
  "isActive": true
}
```
---
11. User-Specific Data
All financial records must be associated with a user.
```text
User
 ├── Transactions
 ├── Budgets
 └── Savings Goals
```
Example:
```text
USR001
 ├── TXN001
 ├── TXN002
 ├── BDG001
 └── GOAL001
```
The UI should never display another user's financial records.
---
12. Main Screens
12.1 Login
Email
Password
Validation
Error messages
Login button
Link to Signup
12.2 Signup
First name
Last name
Email
Password
Confirm password
Validation
Duplicate email handling
12.3 Dashboard
The dashboard should prioritise financial health rather than only expenses.
Main metrics:
Income
Expenses
Savings
Investable amount
Budget health
Savings rate
Savings streak
Recent transactions
Savings goals
AI insights
12.4 Transactions
Features:
Create
Read
Update
Delete
Search
Category filter
Type filter
Date range
Sorting
Pagination if needed
12.5 Budgets
Features:
Add budget
Edit budget
Delete budget
Category-wise limits
Overall budget
Progress indicators
Warning state
Critical state
Overspending state
12.6 Savings Goals
Features:
Create goal
Update goal
Track progress
Add contribution
Target amount
Target date
Completion percentage
Remaining amount
12.7 Insights
Features:
Spending overview
Spending trends
Category breakdown
Saving opportunities
Budget warnings
Positive financial behaviour
12.8 Analytics
Charts:
Expense by category
Income vs expense
Monthly trend
Weekly trend
Daily spending
Month-over-month comparison
12.9 Profile
Features:
Account information
Preferences
Currency
Theme
Notification settings
Future security settings
12.10 Admin
Features:
User management
User status
Role management
Category management
Budget rule configuration
System configuration
---
13. Budget Threshold Configuration
Budget thresholds must not be hardcoded throughout components.
Example configuration:
```js
const budgetRules = {
  warning: 70,
  critical: 90,
  overspent: 100
};
```
Behaviour:
Usage	State
`< 70%`	HEALTHY
`70–89%`	WARNING
`90–99%`	CRITICAL
`>= 100%`	OVERSPENT
This configuration can later be moved to the backend.
---
14. Configurable Categories
Categories should be centrally managed.
Example:
```text
Food
Housing
Transport
Utilities
Entertainment
Shopping
Healthcare
Education
Travel
Investment
Other
```
Avoid logic such as:
```js
if (category === "Food") {
   ...
}
```
Instead use category configuration and IDs.
This makes adding/removing categories easier.
---
15. Savings & Financial Habit System
WealthTrack should encourage positive financial behaviour.
Savings Rate
```text
Savings Rate =
(Savings / Income) × 100
```
Budget Discipline
Percentage of categories currently within budget.
Savings Streak
Number of consecutive days where spending remains within defined rules.
Goal Progress
```text
Goal Progress =
(Current Amount / Target Amount) × 100
```
Example dashboard message:
> 🎉 Your saving rate improved by 4.2% this month.
---
16. AI / Insight Engine
The first version uses a rule-based insight engine.
This keeps the project self-contained and avoids exposing an AI API key in the browser.
Architecture
```mermaid
flowchart LR
    T[Transactions] --> A[Analytics Engine]
    B[Budgets] --> A
    G[Savings Goals] --> A

    A --> I[Insight Engine]

    I --> R1[Overspending Rules]
    I --> R2[Budget Rules]
    I --> R3[Trend Rules]
    I --> R4[Savings Rules]
    I --> R5[Habit Rules]

    R1 --> O[Insight Output]
    R2 --> O
    R3 --> O
    R4 --> O
    R5 --> O

    O --> UI[Insights UI]
```
Example insights
Dining spending increased by 23%.
Food budget is close to its limit.
A category has exceeded its budget.
Monthly spending decreased compared with last month.
Saving rate improved.
A user has maintained a saving streak.
A spending category has unusual growth.
Future
The engine can later support:
```text
RuleBasedInsightProvider
AIInsightProvider
```
The UI should not need to change.
---
17. State Management
Redux Toolkit will manage application state.
Auth
```text
user
isAuthenticated
role
loading
error
```
Transactions
```text
items
loading
error
filters
selectedTransaction
```
Budgets
```text
items
loading
error
```
Savings Goals
```text
items
loading
error
```
Avoid putting every local UI state into Redux. Form input and modal state can remain local when appropriate.
---
18. Recommended Folder Structure
```text
wealthtrack/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.jsx
│   │   ├── routes.jsx
│   │   └── providers.jsx
│   │
│   ├── api/
│   │   └── axiosClient.js
│   │
│   ├── config/
│   │   ├── appConfig.js
│   │   ├── theme.js
│   │   ├── roles.js
│   │   ├── categories.js
│   │   └── budgetRules.js
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── transactions/
│   │   ├── budgets/
│   │   ├── savings/
│   │   ├── insights/
│   │   ├── analytics/
│   │   └── users/
│   │
│   ├── repositories/
│   │   ├── authRepository.js
│   │   ├── transactionRepository.js
│   │   ├── budgetRepository.js
│   │   ├── savingsRepository.js
│   │   └── userRepository.js
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   └── charts/
│   │
│   ├── hooks/
│   │
│   ├── pages/
│   │
│   ├── store/
│   │   └── store.js
│   │
│   ├── utils/
│   │   ├── calculations.js
│   │   ├── dateUtils.js
│   │   ├── currencyUtils.js
│   │   └── validation.js
│   │
│   ├── styles/
│   │   ├── globals.css
│   │   └── components.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── db.json
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```
---
19. Development Roadmap
```mermaid
flowchart LR
    A[1. Vite Setup] --> B[2. Theme & Layout]
    B --> C[3. Axios + JSON API]
    C --> D[4. Redux Store]
    D --> E[5. Authentication]
    E --> F[6. Protected Routes + RBAC]
    F --> G[7. Transactions CRUD]
    G --> H[8. Budget Planner]
    H --> I[9. Savings Goals]
    I --> J[10. Dashboard]
    J --> K[11. Analytics]
    K --> L[12. Insight Engine]
    L --> M[13. Profile]
    M --> N[14. Responsive UI]
    N --> O[15. Testing & Cleanup]
    O --> P[16. GitHub]
    P --> Q[17. Deployment]
```
Milestone 1 — Foundation
Vite project
Dependencies
Theme
Layout
Sidebar
Routing
Milestone 2 — Data Layer
JSON Server
`db.json`
Axios client
Repository layer
Services
Milestone 3 — Authentication
Signup
Login
Logout
Session handling
Protected routes
Role guard
Milestone 4 — Core Finance
Transactions CRUD
Budget CRUD
Savings Goals CRUD
Milestone 5 — Dashboard
Summary cards
Budget health
Savings progress
Recent transactions
Milestone 6 — Analytics
Recharts
Category breakdown
Monthly trends
Income vs expense
Financial metrics
Milestone 7 — Insights
Rule engine
Spending patterns
Budget warnings
Savings recommendations
Milestone 8 — Quality
Responsive design
Loading states
Error states
Empty states
Form validation
Accessibility
Code cleanup
Milestone 9 — Delivery
GitHub
README
Deployment
Demo preparation
---
20. Future Migration Plan
Current
```mermaid
flowchart TD
    A[React + Vite] --> B[Redux Toolkit]
    B --> C[Services]
    C --> D[Repositories]
    D --> E[Axios]
    E --> F[JSON Server]
    F --> G[db.json]
```
Future
```mermaid
flowchart TD
    A[React + Vite] --> B[Redux Toolkit]
    B --> C[Services]
    C --> D[Repositories]
    D --> E[Axios]
    E --> F[Express API]
    F --> G[JWT Middleware]
    F --> H[MongoDB]
```
Migration rule
Do not rewrite the frontend domain logic just because the backend changes.
The main expected changes will be:
API endpoint configuration
Repository/API implementation
Authentication implementation
JWT token handling
Backend validation
MongoDB persistence
---
21. Security Roadmap
Current mini project limitations
The current JSON Server implementation is for educational purposes.
It does not provide production-grade:
Password hashing
JWT authentication
Server-side authorization
Secure session management
Database access control
Future production security
```text
HTTPS
JWT
Refresh Tokens
Password Hashing
Express Middleware
RBAC
MongoDB
Input Validation
Rate Limiting
CORS
Secure Headers
Audit Logging
```
---
22. UI / UX Direction
Theme
The design should communicate:
Money + Savings + Growth + Wealth
Suggested visual direction:
Dark background
Deep charcoal cards
Green for savings and positive growth
Blue for investment/growth
Amber for warnings
Red for overspending
High contrast text
Subtle borders
Clean spacing
Minimal visual noise
Responsive layouts
Design principle
> The user should feel motivated to improve their financial position, not judged for their spending.
---
23. Coding Standards
Components
Keep components small
Prefer reusable components
Avoid duplicated UI
Avoid business logic inside presentation components
API
Axios only
No direct API calls from reusable UI components
Centralise API configuration
State
Redux Toolkit for shared application state
Local state for local UI concerns
Avoid unnecessary Redux state
Configuration
Centralise:
Roles
Categories
Budget thresholds
Theme
API URLs
Application constants
Business logic
Keep calculations in utilities/services:
```text
calculations.js
insightEngine.js
budgetRules.js
```
Do not duplicate financial calculations across pages.
---
24. Quality Checklist
Before considering the project complete:
Authentication
[ ] Signup works
[ ] Login works
[ ] Logout works
[ ] Validation works
[ ] Duplicate email handled
[ ] Protected routes work
[ ] Role-based routes work
Transactions
[ ] Create
[ ] Read
[ ] Update
[ ] Delete
[ ] Search
[ ] Category filter
[ ] Type filter
[ ] Date filter
[ ] Loading state
[ ] Error state
Budgets
[ ] Create budget
[ ] Edit budget
[ ] Delete budget
[ ] Progress calculation
[ ] Warning state
[ ] Critical state
[ ] Overspend state
Savings
[ ] Create goal
[ ] Update goal
[ ] Track progress
[ ] Remaining amount
[ ] Goal completion
Dashboard
[ ] Income
[ ] Expenses
[ ] Savings
[ ] Investable amount
[ ] Budget health
[ ] Recent transactions
[ ] Savings goals
[ ] Financial insights
Analytics
[ ] Category chart
[ ] Monthly chart
[ ] Income vs expense
[ ] Weekly trend
[ ] Summary metrics
Code Quality
[ ] No `fetch()`
[ ] Axios used consistently
[ ] No hardcoded API URLs
[ ] No duplicated business logic
[ ] Reusable components
[ ] Configurable rules
[ ] Clean Redux structure
[ ] Repository/service separation
Deployment
[ ] Production build works
[ ] Environment variables configured
[ ] GitHub repository updated
[ ] Deployment successful
[ ] README updated
---
25. Assignment Rubric Mapping
Assignment Requirement	WealthTrack Implementation
Authentication	Login + Signup + Validation + Protected Routes
Transaction CRUD	Axios + Redux + Repository/Service architecture
Budget Planner	Category budgets + progress + alerts
AI Insights	Dynamic rule-based insight engine
Dashboard Charts	Recharts + live Redux data
Income vs Expense	Dynamic financial calculations
Filtering	Category + Type + Date Range + Search
Role Management	USER + ADMIN + RoleGuard
UI/UX	Responsive dark wealth-focused design
React Structure	Feature-based modular architecture
API/Data Handling	Axios + JSON REST API + loading/error states
Future scalability	Repository layer + service layer + configuration
Future backend	Express + MongoDB compatible
Future authentication	JWT compatible architecture
---
26. Success Criteria
The project should demonstrate this complete user journey:
```mermaid
flowchart TD
    A[Signup] --> B[Login]
    B --> C[Dashboard]

    C --> D[Add Income]
    C --> E[Add Expense]

    D --> F[Updated Financial Summary]
    E --> F

    F --> G[Create Budget]
    G --> H[Budget Progress]

    E --> I[Create Savings Goal]
    I --> J[Savings Progress]

    F --> K[Analytics]
    F --> L[AI Insights]

    K --> M[Understand Spending]
    L --> N[Improve Financial Habits]

    H --> O[Control Spending]
    J --> P[Build Savings]

    O --> Q[Build Wealth]
    P --> Q
```
---
27. Product Roadmap Beyond the Mini Project
Version 1 — Mini Project
React
JSON API
Authentication
RBAC
Transactions
Budgets
Savings Goals
Analytics
Rule-based insights
Version 2 — Backend
Node.js
Express
MongoDB
JWT
Password hashing
Server-side RBAC
API validation
Version 3 — Smart Finance
Real AI insights
Recurring transactions
Automated alerts
Monthly financial reports
Email notifications
Version 4 — Wealth Platform
Investment tracking
Mutual fund tracking
Stock portfolio tracking
Net worth tracking
SIP goals
Financial goal planning
Bank/UPI integrations where appropriate
---
28. Final Architecture Principle
> **Build simple today, but don't build disposable code.**
The mini project should be easy enough to complete within the assignment timeline while maintaining clear boundaries for future evolution.
```text
                WEALTHTRACK
                     │
         ┌───────────┼───────────┐
         ↓           ↓           ↓
       TRACK        SAVE       GROW
         │           │           │
    Transactions   Budgets    Investments
    Income         Goals      Future Module
         │           │           │
         └───────────┼───────────┘
                     ↓
             Financial Health
                     ↓
               AI Insights
                     ↓
              Better Habits
                     ↓
                Build Wealth
```
---
29. Project Status
Area	Status
Product vision	🟢 Defined
Technology stack	🟢 Defined
UI direction	🟢 Defined
Architecture	🟢 Defined
Data model	🟢 Defined
Authentication design	🟢 Defined
RBAC design	🟢 Defined
API strategy	🟢 Defined
MongoDB migration strategy	🟢 Defined
Development	🔴 Not started
Testing	🔴 Not started
Deployment	🔴 Not started
---
30. Next Step
Start implementation with:
Milestone 1 — Vite + React + Project Foundation
Create Vite application
Install dependencies
Create folder structure
Configure Bootstrap
Configure React Router
Configure Redux Toolkit
Create Axios client
Create theme/config files
Build responsive dark layout
Add initial routes
Start JSON Server setup
Once the foundation is stable, build each feature incrementally and update this `README.md` as the source of truth for the project.