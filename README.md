# THE WINGS TOURNAMENTS

A dark, competitive Free Fire tournament website with player entry and a restricted tournament-manager panel.

## Public pages
- Home — brand introduction, tournament formats and entry link.
- Tournaments — available competition formats.
- Rules — player entry and fair-play requirements.
- About — founder and tournament-management credits.
- Contact — Web3Forms enquiry form.
- Player Registration — Web3Forms email entry plus optional database submission.
- Thank You — entry reference and delivery status.

## Brand ownership
- **Founded & owned by:** Ammar Talib
- **Managed by:** Ahmed Raza

## Current hosting
The public website is currently published through GitHub Pages:
https://thewings-tournaments.github.io/thewings.tournaments.com/

GitHub Pages serves static files only. The `/api` server routes in this repository do not run on GitHub Pages. Web3Forms email submission can operate from the browser, but the secure Manager Panel, live database entries and slot booking need the Vercel + Supabase backend described in [BACKEND-SETUP.md](BACKEND-SETUP.md).

## Development
Shared site files are in `assets/`. Server API handlers are in `api/`, shared server-side helpers are in `lib/`, and the private Supabase schema is in `database/schema.sql`.

Never commit database secret keys, manager access codes or session secrets.
