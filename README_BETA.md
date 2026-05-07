# EvoFit Beta Deployment Guide

## Goal
Run a 7-day private beta with 10-30 users on mobile browsers (iPhone + Android).

## Local check
- `npm install`
- `npm run build`
- `npm run dev`

## Deploy to Vercel

Full checklist: see **`DEPLOY_VERCEL.md`** (GitHub setup, env vars on Vercel, smoke tests).

Summary:

1. Push this repo to GitHub.
2. In Vercel: **Import** the repo.
3. **Build:** `npm run build` · **Output:** `dist`
4. Add optional vars from `.env.example` under **Environment Variables**.
5. Deploy — SPA fallback is handled by `vercel.json`.

## Deploy to Netlify
1. Create new site from this project.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy.

SPA routing is handled by `netlify.toml`.

## Beta checklist
- Share URL with 10-30 users.
- Ask users to:
  - sign up
  - complete daily check-in for 7 days
  - submit feedback in app
- Review local analytics event stream in browser storage (`evofit_analytics_events`).
