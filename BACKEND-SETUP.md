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

For a fresh project, run these two files in this exact order:
1. `database/schema.sql`
2. `database/free-shared-manager.sql`

For a project that already used the older single-tier setup, run `database/2026-12-02-pricing-and-entry-flow.sql` once to upgrade the tournament keys, fee validation and public entry policy.

The second script adds payment tracking, makes new public registrations default to `incomplete`, restricts public visitors to the open BR Solo application, allows the authorised manager to review entries, and creates the manager-only payment/slot-booking function. The upgrade script updates existing projects to the current BR Solo price tiers and exact amount checks.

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

1. The player submits the BR Solo form with name, IGN, UID, WhatsApp and optional email/notes. There are no payment fields or payment confirmation in the form.
2. The database saves the application as `incomplete`; the confirmation page then displays PKR 150, the PKR 2,000 prize and Easypaisa transfer details.
3. The player transfers PKR 150, copies the transaction receipt screenshot and sends it through the confirmation page's official WhatsApp button.
4. Ahmed Raza reviews the entry in the manager panel and chooses **Review → Pending**.
5. The manager checks the screenshot and uses **Paid · Book Slot**. The suggested amount matches the selected tier, and the database function rejects any amount that does not match that tier.
6. After exact payment verification, the function records Easypaisa, assigns the next slot for that entry tier and marks the entry `complete`.
7. The manager panel displays the booked slot. Form submission alone never locks a slot.

Easypaisa is manually verified. The website does not connect to Easypaisa or automatically read WhatsApp screenshots.

## 6. Test before accepting real payments

1. Submit a test BR Solo PKR 150 registration. Confirm the form contains no payment details and the saved entry appears as `incomplete`.
2. Confirm the thank-you page displays PKR 150, the PKR 2,000 prize, the Easypaisa card, copy button, WhatsApp screenshot button and OK acknowledgement.
3. Open About → Founder & Owner card, click 14 times within the four-second reset window, select Ahmed Raza, and enter the manager code.
4. Confirm the new entry appears, move it to Pending, and test the payment function using a test row and the exact PKR 150 amount.
5. Confirm an incorrect amount is rejected and the slot is assigned only after exact payment verification. Do not mark a real payment as received unless the screenshot has been checked.
6. Remove or clearly label test entries before accepting real registrations.

## 7. Data and security notes

- Registration rows are stored centrally in Supabase, not in a single browser's local storage.
- The authorised manager can sign in on another device using the same manager account.
- Public visitors can insert incomplete applications, but cannot read the register, set payment values, or book slots.
- The hidden HTML filenames and 14-click entry are obscurity only. Supabase Auth and database RLS protect the actual manager data.
- Keep the project owner account and database password private. Do not commit secret keys.
- Supabase Free projects may pause after about seven days of low activity; visit the dashboard or use the database regularly and monitor Supabase notices.

