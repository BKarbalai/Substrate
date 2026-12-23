# Substrate

A lightweight, multi-page learning platform for computer science and
electronics. It uses vanilla JavaScript with Vite and Supabase Auth/Postgres.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env` and fill in the values from your Supabase
   project (steps below):

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
3. Run `npm install`.
4. Run `npm run dev` and open the local URL printed by Vite (normally
   `http://localhost:5173`).

Do not open `index.html` directly; Vite is required to load the private local
environment file and bundle the Supabase client. On Windows, `Start Substrate.bat`
installs dependencies if needed, starts Vite, and opens the working site.

Without Supabase credentials, the app runs in local demo mode: lessons,
dashboard, XP, streaks, and progress work in this browser and are saved on this
device. Add the Supabase settings below to enable sign-in and synced progress.

## Supabase setup

1. Create a free project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. In **Project Settings → API** (or **Data API** on newer dashboard layouts),
   copy the **Project URL** and the **publishable key**. If the project only
   shows legacy keys, use the public `anon` key. Never use `service_role` or a
   secret key in this frontend.
3. Copy `.env.example` to `.env` in the repository root and set:
   `VITE_SUPABASE_URL` to the project URL and `VITE_SUPABASE_ANON_KEY` to the
   publishable/anon key. `.env` is ignored by git. Restart `npm run dev` after
   changing it.
4. In **Authentication → URL Configuration**, set **Site URL** to
   `http://localhost:5173` and add `http://localhost:5173/**` to the redirect
   URL allow list. Add your production domain there before deploying.
5. In **Authentication → Sign In / Providers**, enable **Email**. Configure
   email confirmation as desired. For this prototype, the sign-up screen tells
   users to confirm their email when Supabase returns no active session.
   Set the minimum password length to 8 or greater in the Auth password
   security settings.
6. To enable Google sign-in:
   - In Google Cloud Console, create an OAuth client ID for a **Web application**.
   - Add `http://localhost:5173` as an authorized JavaScript origin.
   - Add the Supabase callback URL shown in the Supabase Google provider setup
     screen (usually `https://<project-ref>.supabase.co/auth/v1/callback`) as
     an authorized redirect URI.
   - Copy the Google client ID and secret into **Supabase → Authentication →
     Sign In / Providers → Google** and enable the provider. Keep the Google
     client secret in Supabase; it does not belong in `.env` or frontend code.
7. Open **SQL Editor → New query**, paste the contents of
   `supabase/migrations/20261210100000_auth_profiles_progress.sql`, and run it.
   This creates profiles, per-user progress, RLS policies, signup profile
   creation, and the lesson-completion RPC.
8. Restart the Vite dev server and test sign-up, email confirmation, log in,
   Google sign-in, password reset, and log out.

Supabase's default email delivery has testing/rate limits. Configure a trusted
SMTP provider under **Authentication → SMTP Settings** before sending
confirmation or password-reset emails to real users.

The browser only uses the public publishable/anon key; row-level security
restricts profile and progress reads to the authenticated user. Lesson
completion and XP updates go through a database function. Supabase Auth keeps
the session across refreshes. Do not commit `.env` or place a service-role key
in the browser.

## Prototype pages

- Home page and course catalog with CS/Electronics filters
- Course-to-path navigation and a Digital Logic learning path
- Two-pane lesson layout with the reading pane (its own scroll and recap pinned at the bottom) on the left and the tasks/tests on the right
- Dashboard with XP, daily streak, level, and a weekly study goal

Routes are hash-based (for example `#/catalog`, `#/paths/digital-logic`,
`#/dashboard`, `#/signup`, `#/login`, `#/forgot-password`, and
`#/lesson/digital-logic/<lesson-id>`). Course metadata lives in `courses.js`.
Digital Logic has 13 core lessons across five days (about 2.8 hours) plus
five optional bonus lessons, all defined in `digital-logic.js`. Only lessons
1–3 are released (`available`); the rest are fully written but shown as
coming soon — flip `status` in the data file (and the SQL seed) to release
them. Lessons support MCQ, number, truth-table, expression (checked against
the full truth table, not text), circuit-builder and K-map tasks; a lesson
completes at 70% correct tasks. Authenticated users' profile and lesson
progress are stored in Supabase; sign-in is required for the dashboard and
lesson pages when Supabase is configured. There is no payment flow.