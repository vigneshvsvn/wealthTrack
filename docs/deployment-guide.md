# WealthTrack deployment guide

This guide deploys the complete application to:

- **MongoDB Atlas** for persistent database storage.
- **Render** for the Express API.
- **Netlify** for the React/Vite website and the optional Gemini function.

The frontend and API are separate public services. Deploy the frontend only
after the repository is pushed to GitHub. Do not commit `.env` files, API keys,
database passwords, or JWT secrets.

## 1. What you need

- A GitHub account and this project pushed to a GitHub repository.
- A MongoDB Atlas account and a database user.
- Netlify and Render accounts connected to that GitHub account.
- Node.js 22 LTS and npm if you want to test the production build locally.
- A Gemini API key only if you want the optional AI feature.

In this workspace, `wealthtrack/` is the Git repository for the frontend, and
`backend/` is a sibling directory outside that repository. The steps below
assume the frontend and backend are pushed to separate GitHub repositories.
The [`netlify.toml`](../netlify.toml) in the frontend repository configures
Netlify to build the app, publish `dist/`, deploy its Gemini function, and
serve React Router routes correctly.

## 2. Check the production build locally

From a terminal, run:

```powershell
cd wealthtrack
npm ci
npm run build
```

The build should complete and create `wealthtrack/dist/`. The backend is not
needed for the frontend bundle to build. The optional AI key is not needed at
build time.

To preview the generated bundle locally:

```powershell
npm run preview
```

This preview does not replace testing against a deployed API.

## 3. Push both projects to GitHub

1. Push the existing `wealthtrack/` Git repository to GitHub if it is not
   already there. This is the repository you will connect to Netlify.
2. Create a separate, empty GitHub repository for the backend (for example,
   `wealthtrack-backend`). Open PowerShell in the `FinalProject/` workspace
   folder (the folder containing both `backend/` and `wealthtrack/`), then
   push the backend directory:

   ```powershell
   cd .\backend
   git init
   git add .
   git commit -m "Initial WealthTrack backend"
   git branch -M main
   git remote add origin https://github.com/<your-account>/wealthtrack-backend.git
   git push -u origin main
   ```

   Replace `<your-account>` with your GitHub username or organization. Do not
   run `git init` if the backend already has its own Git repository. If you
   prefer one combined repository, first arrange both directories in a single
   repository and adjust the provider root-directory settings accordingly.
3. Confirm `.env`, `.env.*`, and `node_modules/` are not tracked. Keep the
   example environment files, which contain placeholders only.
4. Do not put database credentials, `JWT_SECRET`, or `GEMINI_API_KEY` in
   source files, commits, frontend variables beginning with `VITE_`, or chat
   messages.

Netlify and Render each use their linked repository and branch for automatic
deploys after each push.

## 4. Create a production MongoDB database

1. In MongoDB Atlas, create a project and a cluster in a region reasonably
   close to your Render service.
2. Under **Database Access**, create a database user with a strong,
   unique password. This is not your Atlas website login.
3. Under **Network Access**, allow connections from the Render service's
   outbound IP addresses. Render lists the outbound IP ranges for the service
   in its settings. Add the required addresses to the Atlas IP access list.
   Avoid `0.0.0.0/0` for a production database; it allows connections from
   anywhere.
4. In Atlas, choose **Connect**, then copy the application connection string.
   Replace the username, password, and database name as needed. URL-encode
   special characters in the username or password.
5. Keep the connection string private. You will add it to Render as
   `MONGO_URI`, not to the frontend or GitHub.

Use a dedicated production database. Do not run `npm run seed` against it:
the seed script drops the configured database and is intentionally disabled
when `NODE_ENV=production`.

## 5. Deploy the frontend to Netlify

Creating the Netlify site first gives you its public URL, which you will add
to the backend CORS allowlist in the next section.

1. In Netlify, choose **Add new project** / **Import an existing project** and
   connect GitHub.
2. Select this repository and the branch to deploy.
3. Confirm the build settings match `wealthtrack/netlify.toml`:

   | Setting | Value |
   | --- | --- |
   | Base directory | Leave blank (the repository root is already `wealthtrack/`) |
   | Build command | `npm run build` |
   | Publish directory | `dist` |
   | Functions directory | `src/netlify/functions` |

The build, publish, and functions paths are relative to the frontend
repository root. Do not set the base directory to `wealthtrack` for this
separate frontend repository.

4. Start the first deploy. It can build before the backend is ready; API
   requests will not work until you configure the production API URL below.
5. Copy the assigned site URL, for example
   `https://your-site-name.netlify.app`. Use the origin only: no path and no
   trailing slash.

The Netlify configuration includes a fallback rewrite to `index.html` so
direct visits and refreshes on routes such as `/login` and `/dashboard` work.
It also tells Netlify where to find `gemini.mjs`; without the functions
setting, the deployed AI endpoint would be missing.

### Optional custom frontend domain

In the Netlify site, open **Domain management** and add your custom domain.
Complete the DNS instructions Netlify provides, wait for its HTTPS
certificate, and then use that exact HTTPS origin in both the API environment
variable and the backend CORS allowlist. If you also use the `netlify.app`
domain, list both origins in `CORS_ORIGINS`, separated by commas.

## 6. Deploy the backend to Render

For a backend-only deployment checklist, including Atlas setup, production
environment variables, admin provisioning, and troubleshooting, see the
[backend deployment guide](../../backend/docs/deployment.md).

1. In Render, choose **New** → **Web Service**, then connect the backend
   GitHub repository and deployment branch.
2. Configure the service:

   | Setting | Value |
   | --- | --- |
   | Runtime | Node |
   | Root directory | Leave blank (the backend repository root contains `package.json`) |
   | Build command | `npm ci` |
   | Start command | `npm start` |
   | Health check path | `/health` |

3. Add these environment variables in the Render service's **Environment**
   settings. Never commit their values.

   | Name | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGO_URI` | The Atlas application connection string from step 4 |
   | `JWT_SECRET` | A new, private random secret |
   | `JWT_EXPIRES_IN` | `1d` |
   | `CORS_ORIGINS` | The exact Netlify origin copied in step 5 |

   Generate a random secret locally in PowerShell with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   Copy the output directly to the Render environment setting. Do not use the
   placeholder from `.env.example`.
4. Create the web service and wait for the first deploy to finish.
5. Copy the Render service's HTTPS URL, for example
   `https://wealthtrack-api.onrender.com`.
6. Check the API health endpoint by opening
   `https://wealthtrack-api.onrender.com/health`. It should return JSON with
   `"success": true`.
7. Check `https://wealthtrack-api.onrender.com/api-docs` to confirm the API
   documentation is reachable.

Render supplies the service port through `PORT`; the backend already reads
that variable. Do not set `PORT` to a fixed local value in production.
`CORS_ORIGINS` supports a comma-separated list of exact origins; do not include
a trailing slash.

## 7. Connect Netlify to the Render API

The Vite API URL is embedded into frontend assets during the Netlify build.
Changing it requires a new deploy.

1. In Netlify, open the site's environment variables.
2. Add:

   | Name | Value |
   | --- | --- |
   | `VITE_API_BASE_URL` | `https://wealthtrack-api.onrender.com/api/v1` |

   Replace the example hostname with your actual Render service URL. Do not
   add a trailing slash.
3. Trigger a new Netlify deploy (or push a commit) so Vite rebuilds the site
   with this API URL.
4. After the deploy completes, open the Netlify URL and register an owner
   account. Initial categories and admin access must be provisioned before
   transactions can be entered; see the next section.

## 8. Provision the first administrator and categories

The database starts empty. Registration creates `USER` accounts, while adding
shared categories requires an administrator. The application has no public
admin-bootstrap endpoint. Complete these steps for your trusted owner account
before inviting other users:

1. Register the owner's account from the Netlify site and sign in once.
2. In MongoDB Atlas, open **Data Explorer**, select the database named in
   `MONGO_URI`, and open its `users` collection.
3. Find the document for the exact owner email you just registered. Edit only
   that document's `role` field from `USER` to `ADMIN`; leave the password
   hash and other fields unchanged. Do not promote an account you have not
   verified.
4. Sign out of WealthTrack and sign in again so the frontend receives the
   administrator role in its new login session.
5. Open `/admin` on the Netlify site and add shared categories under category
   management. Categories need a unique name, a type (`INCOME`, `EXPENSE`, or
   `SAVINGS`), and an icon value. Suggested starting choices:

   | Type | Example categories |
   | --- | --- |
   | `INCOME` | Salary, Freelance, Business Income, Investment Returns, Other Income |
   | `EXPENSE` | Housing, Food, Transport, Utilities, Healthcare, Shopping, Education, Entertainment, Insurance, Travel, Subscriptions, Other Expense |
   | `SAVINGS` | Emergency Fund, Investment, Retirement, Other Savings |

   Add only categories that suit the deployment. Transactions require an
   active category of the matching type. Administrators can edit categories
   and deactivate/reactivate them in the same management screen.
6. Confirm the categories appear in the transaction form before inviting
   regular users.

Do not run `npm run seed` against production. It is destructive and blocked
when `NODE_ENV=production`.

## 9. Enable the optional AI feature

The Gemini function runs on Netlify; its key must be a server-side Netlify
environment variable and must never be prefixed with `VITE_`.

1. In Netlify site environment variables, add `GEMINI_API_KEY` with your
   Gemini API key.
2. Optionally add `GEMINI_MODEL` with the model identifier supported by your
   Gemini account. This is a public model identifier, not a credential; the
   Netlify config excludes only this variable from secret scanning. If omitted,
   the function uses its code default.
3. Trigger a new deploy so the function is built with the updated environment.
4. From the deployed site's Insights page, test AI analysis.

Without `GEMINI_API_KEY`, all core non-AI features should still work; AI
requests return a configuration error.

## 10. Verify the complete deployment

- `https://<render-service>.onrender.com/health` returns a successful health
  response.
- `https://<render-service>.onrender.com/api-docs` loads Swagger UI.
- The Netlify homepage and direct links such as `/login` and `/dashboard`
  load, including after a browser refresh.
- Registration and login work from the deployed site.
- The designated owner can open `/admin` and the transaction form shows
  active categories for income, expense, and savings.
- Authenticated API requests work without CORS errors in the browser console.
- Creating a transaction, budget, or savings goal persists after a fresh
  login.
- If enabled, the AI feature returns a response and its key is absent from
  browser source and network requests.
- Render logs show a successful MongoDB connection and no repeated crashes.

## 11. Updating the app and operating it

- Push code changes to the connected branch; Netlify and Render will build
  and deploy their respective folders.
- If you change `VITE_API_BASE_URL`, redeploy Netlify because Vite embeds it
  at build time.
- If you change `CORS_ORIGINS`, redeploy/restart the Render service.
- If you change a secret or database password, update the corresponding host
  environment variable and redeploy/restart the service.
- Set up regular Atlas backups and confirm you can restore them before using
  important data.
- Review Render and Netlify logs after deploys. Free or trial plans may have
  usage limits, cold starts, sleeping services, or other restrictions; check
  each provider's current plan details.
- Treat financial data as sensitive. The current frontend stores JWTs in
  browser local storage, the API does not currently have rate limiting wired
  in, and account registration creates `USER` accounts only. Review these
  limitations and establish operational monitoring, backup, access, and
  incident-response procedures before inviting real users.

There is no production admin bootstrap flow. If admin functions are needed,
have a trusted database administrator promote a specifically verified account
after it registers. Never use the destructive seed command to create production
admin accounts.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Render deploy fails before starting | Confirm the backend repository root is selected, build command is `npm ci`, and required environment variables are present. |
| Render keeps restarting | Check Render logs for Atlas DNS, credentials, or IP access-list errors. Confirm `MONGO_URI` points to the intended database. |
| Browser reports a CORS error | Set `CORS_ORIGINS` to the exact Netlify HTTPS origin, with no trailing slash; include custom and Netlify origins if both are used. Restart Render. |
| Website still calls localhost | Set Netlify `VITE_API_BASE_URL` to the Render URL plus `/api/v1`, then trigger a fresh Netlify build. |
| Refreshing `/login` or another route returns 404 | Confirm the frontend repository's `netlify.toml` was used and the SPA rewrite is included in the deploy. |
| Category selectors are empty | A new production database has no category records. Create active categories in **Admin Dashboard → Categories**; the admin management list includes inactive categories as well. Do not run the destructive seed script in production. |
| AI returns a configuration error | Add `GEMINI_API_KEY` to Netlify's server-side environment and redeploy. Check the Netlify function logs. |
| Database connection times out | Check Atlas Network Access for the Render service's current outbound IP addresses and confirm the database user/password. |

## Provider documentation

- [Netlify build configuration](https://docs.netlify.com/build/configure-builds/overview/)
- [Netlify monorepos](https://docs.netlify.com/build/configure-builds/monorepos/)
- [Netlify Functions configuration](https://docs.netlify.com/build/functions/configuration/)
- [Netlify single-page app rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/#history-pushstate-and-single-page-apps)
- [Render web services](https://render.com/docs/web-services)
- [Render Node/Express deployment](https://render.com/docs/deploy-node-express-app)
- [MongoDB Atlas network access](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
