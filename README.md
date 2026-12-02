# THE WINGS TOURNAMENTS

A competitive Free Fire tournament platform with shared player registration, post-submission Easypaisa instructions and manager-verified slot booking. The current open BR Solo tier is PKR 150 entry with a PKR 2,000 winning prize.

## Public pages
- Home — tournament introduction and formats.
- Tournaments — Solo, Duo, Squad and Clash Squad.
- Rules — player requirements and fair-play rules.
- About — founder and tournament-management credits.
- Contact — tournament support.
- Player Registration — public registration saved to the shared database.
- Thank You — entry confirmation and reference.

## Ownership
- Founded & owned by: Ammar Talib
- Managed by: Ahmed Raza

## Hosting and data
The public website is hosted on GitHub Pages. The shared tournament register and manager authentication use Supabase. The current workflow is designed for Supabase Free and does not require Vercel.

Setup instructions: [BACKEND-SETUP.md](BACKEND-SETUP.md)

## Private manager entry
The About page Founder & Owner card opens the hidden three-stage management flow after 14 clicks, with a four-second reset window. Supabase Auth verifies the manager; database RLS limits access to the authorised manager account.

## Important
The manager register is shared through Supabase, not browser local storage. Payment is confirmed manually after the Easypaisa receipt is checked on WhatsApp. Slot assignment and the Complete status are recorded by a database function.
