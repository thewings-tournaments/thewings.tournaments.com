# THE WINGS TOURNAMENTS

A dark, competitive Free Fire tournament website built around organised events, player registration and fair play.

## Public pages
- Home — brand introduction, tournament formats and entry link.
- Tournaments — available competition formats.
- Rules — player entry and fair-play requirements.
- About — founder and tournament-management credits.
- Contact — tournament support and general enquiries.
- Player Registration — player and team registration.
- Thank You — entry confirmation and reference.

## Brand ownership
- **Founded & owned by:** Ammar Talib
- **Managed by:** Ahmed Raza

## Current hosting
The public website is currently published through GitHub Pages:
https://thewings-tournaments.github.io/thewings.tournaments.com/

GitHub Pages currently hosts the public website. Server-side API routes and database services require the deployment configuration described in [BACKEND-SETUP.md](BACKEND-SETUP.md).

## Development
Shared site files are in `assets/`. Server API handlers are in `api/`, shared server-side helpers are in `lib/`, and the private Supabase schema is in `database/schema.sql`.

Never commit database secret keys, manager access codes or session secrets.

## Private operations file
The About page Founder & Owner card opens a three-stage private management flow after 14 clicks, with a four-second reset window. The standalone panel keeps its manual register in the current browser and supports CSV/JSON backup and restore. It does not synchronise player registrations between devices. Because GitHub Pages serves static files, this client-side access gate is an obfuscation barrier, not server-enforced authentication.
