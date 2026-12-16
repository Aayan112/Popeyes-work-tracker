# Work Tracker: Supabase setup

Your app is still a static site (`index.html`, `sw.js`, `config.js`, icons). Data now lives in Supabase, per user, protected by Row Level Security.

## 1. Create the project
1. Go to https://supabase.com, create a project (free tier is fine).
2. Wait for it to finish provisioning.

## 2. Create the tables, RLS and realtime
1. Dashboard > **SQL Editor** > **New query**.
2. Paste the whole of `supabase/schema.sql` and press **Run**. It is safe to re-run.

What it creates: `user_settings`, `shifts`, `rates`, `holidays`, `checklist_items`, `actual_salaries`. Each row has a `user_id` that references `auth.users(id)` with `on delete cascade`. RLS is enabled and forced on all six tables, with select/insert/update/delete policies of `auth.uid() = user_id`. The `anon` role has no table access at all. All six tables are added to the `supabase_realtime` publication.

## 3. Configure authentication
Dashboard > **Authentication**:
- **Providers > Email**: enabled. Keep "Confirm email" on if you want verified emails (recommended). Turn it off for instant sign-up while testing.
- **Policies / Sign In**: set minimum password length to **8** or more.
- **URL Configuration**: set **Site URL** to the address where you host the app (e.g. `https://yourname.github.io/worktracker/`). Add the same address, and `http://localhost:8080` if testing locally, to **Redirect URLs**. Confirmation and password-reset emails link back here.

## 4. Add your keys
Dashboard > **Project Settings > API**. Copy:
- **Project URL**
- **anon / publishable key**

Paste them into `config.js`:
```js
window.SUPABASE_CONFIG = { url: 'https://xxxx.supabase.co', anonKey: 'eyJ...' };
```
**Never use the `service_role` / secret key.** It bypasses RLS. The anon key is designed to be public; RLS is what protects the data. The app refuses to start if it detects a service key in `config.js`.

## 5. Run / host
Service workers need http(s), not `file://`.
- Local: `python3 -m http.server 8080` in this folder, open http://localhost:8080
- Hosting: any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel). Upload all files.

## 6. First sign-in and migrating your old data
1. Open the app **in the same browser you used before** (that is where the old localStorage data is).
2. Choose **Create account**, confirm your email if asked, then sign in.
3. On the first sign-in of a new account, the app automatically uploads everything from that browser (shifts, rates, holidays, checklist, actual salaries, pay rules, last backup date) and shows "Data migrated".
4. The old local copy is not deleted. It is kept under the key `mcd_tracker_v1_migrated_backup` as a safety copy.

Duplicate protection:
- Rows are upserted by primary key, so re-running a migration after an interruption never duplicates anything.
- If you sign in to an account that already has data from a browser that still has old data, you are asked whether to merge. Shifts that match an existing shift (same date, times, hours, station, holiday flag) are skipped, as are rates, holidays, and checklist items that already exist, and existing actual-salary entries are never overwritten.
- Each browser migrates once.

If you have several devices with old data, sign in on the one with the most complete data first, then the others (they will offer to merge).

New accounts with no local data start empty (no shifts, cut-offs, checklist items or actual-salary entries) but come with the default hourly rates and Philippine holiday calendar. Users can add their own data or restore a backup file from Settings > Backup.

## 7. Cross-device sync
Sign in with the same email/password on another device. Changes save about half a second after you make them and appear on your other devices automatically through Supabase Realtime. The app also re-checks when you return to it and once a minute as a fallback. The pill in the header shows Synced / Saving… / Not saved / Offline.

Notes: it is last-write-wins per row. If you are offline, changes are held in memory and retried automatically once you reconnect, so keep the tab open until the pill says Synced. A warning appears if you try to close the page with unsynced changes.

## 8. Troubleshooting
| Symptom | Fix |
|---|---|
| "Supabase isn't configured yet" | Fill in `config.js` |
| "Database tables are missing" | Run `supabase/schema.sql` |
| "Permission denied by the database" | Re-run the SQL; confirm you are signed in |
| Confirmation email link opens wrong page | Fix Site URL / Redirect URLs in Auth settings |
| Changes don't appear live on another device | Check the tables are in the realtime publication (re-run the SQL). The 60s poll and tab refocus still sync |
| Old version still showing | Hard refresh once (cache version is `work-tracker-v2`) |
| Hit email rate limit | Supabase's built-in mailer is limited. Configure custom SMTP for production |
