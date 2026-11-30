# THE WINGS TOURNAMENTS — shared registration and manager setup

The public site remains on GitHub Pages. The shared register uses Supabase Free directly from the browser; this setup does not require Vercel.

## 1. Create a Supabase project

1. Create a Supabase account and a new project on the Free plan.
2. Choose a strong database password and save it privately.
3. Wait for the project to finish provisioning.

Supabase Free currently includes a 500 MB database and can pause projects after a week of low activity. Check the current limits before launching a live tournament:
- https://supabase.com/pricing
- https://supabase.com/docs/guides/platform/free-project-pausing

## 2. Create the tables and security policies

Open the Supabase project → SQL Editor.

Run these two files in this exact order:
1. `database/schema.sql`
2. `database/free-shared-manager.sql`

The second script updates the existing entries table, makes new public registrations default to `incomplete`, restricts public visitors to inserting application details only, allows the authorised manager account to read/review entries, and creates the atomic payment/slot-booking function.

Do not skip the second file. It contains the Row Level Security (RLS) policies and manager-only payment function.

## 3. Create the private manager account

In Supabase → Authentication → Users:

1. Disable public user sign-ups in Authentication settings. The public tournament registration form does not require a player account.
2. Add one user manually:
   - Email: `thewings.tournaments@gmail.com`
   - Password: the six-digit manager access code Ammar selected.
3. Confirm the email for this user in the dashboard.

The six-digit code is used as the password for this one Supabase Auth account. It is not embedded in the website source. Supabase Auth verifies it, and the database RLS policy permits only the designated manager email to read/update entries. A six-digit numeric password is weaker than a long password; keep sign-ups disabled and use the account only for this manager. Supabase recommends passwords of at least eight characters.

## 4. Connect the public website to Supabase

Open Supabase → Project Settings → API (or API Keys):

- Copy the **Project URL**.
- Copy the **publishable key** (or legacy **anon** public key).

Edit `assets/supabase-config.js` and replace only these two placeholders:

- `PASTE_SUPABASE_PROJECT_URL_HERE`
- `PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE`

Keep `TW_MANAGER_EMAIL` as `thewings.tournaments@gmail.com`.

**Never paste a `service_role`, `sb_secret_`, or other secret key into the website.** The browser configuration is public by design; RLS is what restricts database access.

Commit the configuration file to the GitHub repository. GitHub Pages will publish the update.

## 5. How the tournament workflow works

1. A player submits the registration form. A row is saved in the shared database with status `incomplete`.
2. The manager panel receives the new row automatically while open (Supabase Realtime) and also has a Refresh control.
3. After checking the application, Ahmed Raza chooses **Review → Pending**.
4. The player sends the Easypaisa payment screenshot to the manager on WhatsApp.
5. The manager checks the screenshot manually, opens **Mark Paid**, and enters the exact PKR amount received.
6. **Paid · Book Slot** calls the database function. It stores the amount, records Easypaisa and payment time, assigns the next available slot for that tournament format, and changes the entry to `complete`.
7. The panel shows a green **SLOT BOOKED** confirmation and the completed entry.

Easypaisa is manually verified. The website does not connect to Easypaisa or automatically read WhatsApp screenshots.

## 6. Test before accepting real payments

1. Open the public site on one device and submit a test registration.
2. Open About → Founder & Owner card, click 14 times within the four-second reset window, select Ahmed Raza, and enter the manager code.
3. Confirm the test row appears as `incomplete`.
4. Click **Review → Pending** and confirm its status changes.
5. Use a test record to verify the amount and slot-booking flow. Do not mark an actual payment as received unless it has been checked.
6. Delete test records or label them clearly before opening registration.

## 7. Data and security notes

- Registration rows are stored centrally in Supabase, not in a single browser's local storage.
- The authorised manager can sign in on another device using the same manager account.
- Public visitors can insert incomplete applications, but cannot read the register, set payment values, or book slots.
- The hidden HTML filenames and 14-click entry are obscurity only. Supabase Auth and database RLS protect the actual manager data.
- Keep the project owner account and database password private. Do not commit secret keys.
- Supabase Free projects may pause after about seven days of low activity; visit the dashboard or use the database regularly and monitor Supabase notices.

