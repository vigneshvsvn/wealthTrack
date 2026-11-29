# WealthTrack User Guide

This guide shows a normal user how to sign in and use the complete WealthTrack
workflow:

1. Create a monthly budget.
2. Create a savings goal.
3. Add transactions.
4. Use the dashboard, Analytics, and Insights pages.
5. Ask the AI financial assistant.
6. Log out.

## 1. Create an account

1. Open the WealthTrack website and choose **Create one** from the sign-in page.
2. Enter:
   - First name
   - Last name
   - Email address
   - Password
   - Confirm password
3. Use at least eight characters, including uppercase letters, lowercase
   letters, and numbers.
4. Select **Create Account**.
5. After successful registration, sign in with your email and password.

## 2. Sign in

1. Open `/login`.
2. Enter the email address and password used for registration.
3. Select **Sign In**.
4. Successful sign-in opens the Dashboard.

Keep the password private. Sign-out removes the saved login session from this
browser. A missing or expired session requires signing in again.

## 3. Review the Dashboard

The Dashboard provides a monthly or yearly view of the selected period.

Use the month/year controls at the top to change the period. Review:

- **Income**: all income transactions in the period.
- **Expense**: all expense transactions in the period.
- **Savings**: all savings transactions in the period.
- **Balance**: Income minus expense and savings.
- **Budget Remaining**: the total budget for the period minus expenses.
- Financial overview bars and expense categories.
- Recent or summary activity below the cards.

The dashboard calculation for balance is:

```text
Balance = Income - Expenses - Savings
```

If no budget is configured, Budget Remaining shows `₹0`.

## 4. Create a monthly budget

1. Select **Budgets** in the left sidebar.
2. Select **Add Budget**.
3. Complete the form:
   - **Category**: choose an expense category.
   - **Month**: choose the month, for example `2026-11`.
   - **Monthly Budget Limit**: enter an amount of at least `1`.
4. Select **Add Budget**.

Example: create a Housing budget of `₹30,000` for November 2026.

Each category can normally have one budget for the same month and year. Use
the edit action to change an existing limit. Use the delete action to remove
it.

The Budgets page shows the planned limit, actual expense, remaining amount,
and utilization percentage for the selected month.

## 5. Create a savings goal

1. Select **Savings** in the sidebar.
2. Select **Add goal**.
3. Enter:
   - A goal name, such as `New Car`
   - A target amount
   - A target date
4. Select **Create goal**.

The page displays:

- Savings transaction total.
- Total target amount for all goals.
- Saved toward goals.
- Individual goal progress.
- Recent savings activity.

A goal is **ACTIVE** until its saved amount reaches its target. It becomes
**COMPLETED** when the target is reached.

## 6. Add transactions

1. Select **Transactions** in the sidebar.
2. Use the form on the right side of the page.
3. Choose a transaction type:
   - **Expense**
   - **Income**
   - **Savings**
4. Enter an amount of at least `1`.
5. Select a category of the matching type.
6. Choose the transaction date.
7. Enter a note if needed.
8. Select **Add Transaction**.

### Add an expense

For example:

- Type: **Expense**
- Amount: `20000`
- Category: `Housing`
- Date: `2026-11-29`
- Note: `Monthly rent`

The expense appears in the transaction list and reduces the dashboard balance
and selected budget's remaining amount.

### Add income

For example:

- Type: **Income**
- Amount: `100000`
- Category: `Salary`
- Date: `2026-11-29`
- Note: `Monthly salary`

Income increases the dashboard balance.

### Add savings and link it to a goal

For a savings transaction:

1. Choose **Savings**.
2. Enter the amount.
3. Select a savings category.
4. Choose the date and enter a note.
5. In **Savings Goal**, select the goal to receive the contribution.
6. Select **Add Transaction**.

To record savings that are not assigned to a goal, leave the savings goal field
as **General savings (no goal)**.

Linked savings transactions automatically update that goal's saved amount.
The full effect is:

- Creating a linked savings transaction adds to the goal.
- Editing or moving the transaction updates the old and/or new goal.
- Unlinking or deleting the transaction removes its contribution.

Savings also reduce the available balance because the amount is deducted from
income along with expenses.

## 7. Find and change transactions

Use the **All Transactions** filter area to search by:

- Text in the note, category, type, or date.
- Transaction type.
- Category.
- From date and to date.
- Date or amount sorting.

Use the edit icon to update a transaction. Use the delete icon and confirm to
remove it. Editing or deleting a savings transaction also refreshes the linked
goal where applicable.

## 8. Use Analytics

Select **Analytics** to compare financial activity by month or year.

Analytics provides:

- Income and expense summaries.
- Savings totals.
- Net cash flow.
- Savings rate.
- Expense-by-category charts.
- Budget utilization.
- Period-based comparison views.

Use the period controls to review a particular month or year.

## 9. Use Insights

Select **Insights** to review:

- Income, expense, and savings comparisons with the previous period.
- Spending patterns and overspending warnings.
- Budget position and remaining budget.
- Rule-based financial observations.

Select a Monthly or Yearly period and use the period selector to match the
dashboard data you want to review.

## 10. Use the WealthTrack AI assistant

The AI assistant appears on the Insights page.

1. Scroll to **AI FINANCIAL ASSISTANT**.
2. Choose a suggested question, or enter a question such as:
   - `Where am I overspending?`
   - `How can I improve my savings?`
   - `Which budget needs attention?`
3. Select **Ask AI**.
4. Read the generated summary in the output panel.

The assistant receives a summary of the selected financial data. It cannot
invent transaction records, and its response is general guidance rather than
professional financial advice.

The AI feature requires the configured Gemini API environment in the deployed
or local server environment. If it is not configured, an error is shown in the
assistant panel.

## 11. Review profile and settings

Select **Profile** in the sidebar.

The page shows account information and identity details. Browser preferences
may include:

- Currency display preference.
- Preferred period.
- Preferred start page.

These preferences are currently saved in browser local storage. They do not
automatically update backend account fields or every currency display in the
application.

## 12. Log out

1. Scroll to the bottom of the left sidebar.
2. Select **Logout**.
3. The application clears the local login token and user session.
4. You return to the sign-in page.

## Recommended daily workflow

1. Sign in.
2. Check the Dashboard.
3. Add income, expense, and savings transactions.
4. Link savings transactions to their goal.
5. Review the Budgets page for overspending.
6. Review Insights and ask the AI for a period-based summary.
7. Use Analytics for broader month or year comparisons.
8. Log out after finishing.

## Common issues

| Problem | What to check |
| --- | --- |
| Cannot sign in | Confirm the email and password, account status, and backend server |
| Category selector is empty | An administrator must create active categories |
| Budget does not appear | Confirm the selected month and category |
| Saving transaction does not update a goal | Confirm that a savings goal was selected and the category type is `SAVINGS` |
| Dashboard balance is lower than expected | Savings and expenses are both deducted from income |
| Budget remaining is `₹0` | No budget exists for the selected period |
| AI shows a configuration error | Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the server environment |
| Session is redirected to login | The JWT may be missing or expired; sign in again |
