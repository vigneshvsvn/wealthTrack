# WealthTrack Functional Guide

## 1. Product overview

WealthTrack is a personal-finance application for recording income, expenses,
and savings; setting monthly spending budgets; monitoring savings goals; and
reviewing financial patterns. The interface is a React single-page app. Account
and financial records are served by the WealthTrack backend and stored in
MongoDB.

The app has two access levels:

- **User**: uses the personal finance pages for the signed-in account.
- **Admin**: can access the admin dashboard in addition to the regular pages.

## 2. Getting started

1. Start MongoDB and the backend using the [local setup instructions](../README.md#run-locally).
2. In a separate frontend terminal, run `npm run dev` from `wealthtrack/`.
3. Open the Vite URL printed by the frontend and use **Create one** to register,
   then sign in.
4. The frontend stores the signed-in user and bearer token locally. Protected
   pages become available after login.

Registration requires a first name, last name, email, and password. The backend
enforces valid names/email and a password of at least eight characters with
uppercase, lowercase, and numeric characters. The signup form also checks that
the confirmation password matches.

## 3. Navigation and pages

| Page | Purpose |
| --- | --- |
| Home | Public introduction and links to sign up or sign in |
| Dashboard | Selected-period financial summary, budgets, spending categories, and recent transactions |
| Transactions | Create, edit, delete, search, filter, and sort income, expense, and savings entries |
| Budgets | Set and manage monthly category limits and compare them with actual expenses |
| Savings | Review savings activity and create, edit, or delete savings goals |
| Insights | Review calculated comparisons, spending patterns, budget warnings, and optional AI analysis |
| Analytics | Compare income, expenses, savings, and budgets by month or year |
| Profile & Settings | View account details and save local display preferences |
| Admin Dashboard | Admin overview, user management, category management, and activity |

The admin route requires an authenticated user with the `ADMIN` role. Hiding
the route in the frontend is not the security boundary; backend admin endpoints
also enforce the role.

## 4. Transactions

Transactions are the underlying activity used by the dashboard, analytics,
insights, budgets, and savings activity list.

### Add or edit a transaction

From **Transactions**, use the form beside the transaction list:

1. Choose **Expense**, **Income**, or **Savings**.
2. Enter an amount of at least 1.
3. Choose an active category whose type matches the selected transaction type.
4. Choose a date and optionally enter a note.
5. For **Savings**, optionally select one of the user's savings goals. Select
   **General savings (no goal)** to leave it unlinked.
6. Submit. The entry is created for the authenticated account.

The edit action opens the same form with the selected transaction's values.
Delete asks for confirmation before removing the record. A successful change is
reflected in the shared transaction state.

### Find transactions

The transaction list supports:

- Free-text search across note, category, type, and date.
- Type and category filters.
- Inclusive from/to date filters.
- Date ascending/descending and amount ascending/descending ordering.

The filter is applied to the transactions loaded from the backend. The frontend
loads all result pages before applying its client-side search and filters.

## 5. Budgets

Budgets are monthly limits for a category. The Budgets page starts on the
current month and provides a month selector covering recent months and months
with saved budgets.

Create a budget by selecting a category, month, and amount. Amounts must be at
least 1. The application prevents a second budget for the same category and
month before submitting; the backend also enforces uniqueness for the
authenticated user/category/month/year combination.

For the selected month, the page displays:

- Total planned budget.
- Income and total expenses.
- Remaining budget (total budget minus expenses).
- Per-category budget, actual expense, remaining value, and utilization.
- An over-budget state when expenses exceed a category's limit.

The page calculates month-specific spending from transaction dates. This avoids
using the backend's current budget-utilization endpoint, whose implementation
does not yet restrict spending to the budget's month and year.

## 6. Savings

The Savings page provides two views of backend-supported data:

- **Savings activity**: totals and recent entries whose transaction type is
  `SAVINGS`.
- **Savings goals**: create, edit, delete, and review target amount, target
  date, current amount, and progress.

To record a savings transaction, open **Transactions**, choose **Savings**,
select a category of type `SAVINGS`, and optionally choose a goal.

Linked transactions contribute directly to their selected goal:

- Creating or editing the amount/date updates the goal's current amount.
- Moving a transaction to another goal subtracts from the old goal and adds to
  the new goal.
- Unlinking or deleting a transaction removes it from the goal total.
- The goal becomes **COMPLETED** when its current amount reaches its target;
  otherwise it remains **ACTIVE**.

General savings transactions do not belong to a goal, but they are still
included in savings activity and dashboard/analytics savings totals.

## 7. Dashboard, analytics, and insights

The Dashboard provides monthly/yearly views and derives its totals and
category-level summaries from the signed-in user's transactions and budgets.
The Analytics page presents period summaries and visual comparisons, including
income, expenses, savings, net cash flow, top spending categories, and budget
position.

Insights compares the selected period with a previous period, calculates
spending/savings rates, and displays budget utilization warnings and
rule-based messages. These views use records retrieved from the backend; their
period selection and charts are calculated in the frontend.

### WealthTrack AI

The AI assistant is available in Insights. Ask a question or choose a suggested
question about the financial summary supplied by the page. A response is
generated through the Gemini function when the function and its server-side
environment variables are configured. The response is general information, not
financial advice; it should not be treated as a recommendation to buy or sell a
specific financial product.

## 8. Profile and preferences

Profile displays the account identity and role returned at login. The settings
form stores currency, preferred period, and preferred start page in browser
local storage.

These settings are currently frontend preferences: saving them does not update
the backend user record, change the currency formatting across all pages, or
redirect to the selected start page after login.

## 9. Admin features

The Admin Dashboard combines:

- An overview of user counts and API availability.
- User listing, search, status/role filtering, edits, role/status changes, and
  account deactivation.
- Category listing and category create/edit/activation controls for shared
  categories.
- Recent user/account activity derived from the available user data.

The backend user-list and category-management-list endpoints are admin-only.
The category manager shows active and inactive records so administrators can
reactivate categories. Transaction and other regular category selectors use
the active category list. A new database starts with no categories unless the
development seed is used or an administrator adds them. See the
[deployment guide](deployment-guide.md) for suggested starting categories.

## 10. Data, errors, and persistence

- Financial records are saved by the backend and persist in MongoDB.
- Dashboard values are derived from persisted records, not the legacy
  `db.json`.
- Validation/API errors are shown in the relevant form or page when available.
- A `401` usually means the token is missing, invalid, or the account is no
  longer active; sign in again after correcting the backend/account issue.
- An empty list means no matching backend records were returned for that user
  and selected period.

The `db.json` file remains in the frontend folder for reference only. The
frontend no longer starts JSON Server and does not use this file as an API.
