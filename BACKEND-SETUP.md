# THE WINGS TOURNAMENTS — backend setup

The website uses a server-side API and a private Supabase database. The browser never receives the Supabase secret key or Ahmed Raza's manager access code.

## 1. Create the database
1. Create a Supabase project.
2. Open SQL Editor.
3. Run the complete file at database/schema.sql.

## 2. Deploy with API support
This repository contains Vercel serverless API routes in the api folder. Deploy the repository to Vercel and connect it to this GitHub repository. GitHub Pages is static hosting and cannot execute these API routes.

## 3. Add Vercel Environment Variables
Under Project Settings → Environment Variables, add:
- SUPABASE_URL — your Supabase project URL.
- SUPABASE_SECRET_KEY — your Supabase sb_secret_ key. Keep it server-only.
- MANAGER_ACCESS_CODE — the manager's six-digit numeric access code. Set it only in Vercel Environment Variables; do not put its value in GitHub files.
- SESSION_SECRET — a random secret with at least 32 characters.
- IP_HASH_SECRET — a separate random secret with at least 32 characters.

Form email delivery uses the Web3Forms access key embedded in the public player-entry and contact forms. The player form sends the email and attempts the manager database save in parallel. If the database is not configured, the email can still reach the tournament inbox for manual review; the manager panel will show entries only after the Supabase and Vercel backend is live. This access key is intended for browser-side form submissions; never place Supabase or manager secrets in the page.

Generate secrets on your own computer with: openssl rand -hex 32
Never commit real keys or access codes to GitHub and never send them through chat.

## 4. Redeploy
After adding the variables, create a new Vercel deployment. Test one entry, then log in to the manager panel and confirm that the entry appears.

## Manager entrance

The static-site manager entrance uses three separate no-index pages: a panel selector, an access verification page and the final welcome/dashboard page. On the About page, click the Founder & Owner card (Ammar Talib) 14 times continuously. Each click must happen within four seconds of the previous click; a gap of four seconds or more resets the counter to zero. Choose Ahmed Raza, enter the access code and the welcome dashboard opens.

This static panel stores manually maintained records in the current browser's local storage. It includes search, status/slot management, CSV export, and JSON backup/restore. It does not automatically read registrations from other visitors' devices or synchronise records across browsers. The access gate uses a salted client-side hash and obfuscated file routing, but it is still not server-enforced authentication. A determined visitor can inspect or reverse-engineer static browser code, and a six-digit hash can be brute-forced. Use a server-backed authenticated panel for sensitive or shared live records. Use a server-backed authenticated panel for sensitive or shared live records.


## Slot booking
Entries arrive as Pending. In the manager panel choose a status and enter a slot number to confirm and book it. The database prevents the same slot number from being confirmed twice in the same tournament format. Changing an entry to Pending, Waitlisted or Rejected releases its slot.

## Important
The GitHub repository now contains application code and the database schema. Live form storage and manager login are not active until the Supabase SQL is run, Vercel is deployed and the environment variables are configured. Do not use the manager panel for real entries before those steps are complete.