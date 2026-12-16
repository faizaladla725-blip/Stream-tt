# BAYZZSTREAM

Modern Gen-Z streaming/catalog UI for a fan-made JKT48 community hub.

## Connected Supabase project
- Project: `jkt48-hub`
- Project ref: `ysjfczxnyvqhoebxuryc`
- Region: Southeast Asia (Singapore)
- The show-token tables and redeem RPC migration have already been applied to this Supabase project.

## Features
- Download-catalog inspired discovery UI (not a marketplace layout).
- Live player uses the separate playback endpoint.
- Theater schedule data reads from Supabase `public.schedules`; JKT48Connect is used only for schedule sync/information.
- Replay catalog reads from a safe Supabase RPC; JKT48Connect is used only for theater schedule/poster information.
- Supabase email/password login.
- One-time redeem token per show, stored hashed in Supabase.
- Playback endpoint is protected by a server-side check against `show_access_grants`.
- Copyright footer: BAYZZSTREAM.

## Setup
1. Copy `.env.example` to `.env.local`.
2. Keep the supplied Supabase URL and publishable key as-is; they belong to the connected `jkt48-hub` project.
3. Replace `JKT48CONNECT_API_KEY` with a rotated key. Do not use the key previously pasted in chat.
4. `npm install`
5. `npm run dev`

## Redeem token administration
Tokens are stored as SHA-256 hashes in `public.show_access_tokens`. Only admins can manage the table through RLS.
To create a token for a schedule, use Supabase SQL Editor (replace schedule UUID and example code):

```sql
insert into public.show_access_tokens (code_hash, schedule_id, note)
values (
  encode(extensions.digest(upper('BAYZZ-ABCD-1234'), 'sha256'), 'hex'),
  'PUT-SCHEDULE-UUID-HERE',
  'Token giveaway show'
);
```

A token can be redeemed once for the schedule it belongs to. The function `public.redeem_show_token(p_code, p_schedule_id)` validates it atomically and records access in `public.show_access_grants`.

## Playback integration
Live playback calls `JKT48_PLAYBACK_API_URL`, independently from the JKT48Connect API key. The endpoint request/response contract was not independently verified; confirm whether it expects headers, query parameters, or a body. The UI currently detects an HLS URL in common response fields. The server blocks playback unless the logged-in user has a matching `show_access_grants` row.

## Notes
- Schedules must be synced/inserted into `public.schedules` before the show list and redeem form can target them.
- Email confirmation can be disabled in Supabase Authentication settings if you want signup/login without email verification.
- Never put a Supabase service-role key or playback credentials in frontend environment variables.
- The fan project is not affiliated with JKT48.
