# Glossa Frontend — FIX PLAN

Derived from `Frontend/logs/audit_static.log` (Phase 1) and
`Frontend/logs/audit_runtime.log` (Phase 2).

Baseline: all 21 routes compile (build fails only on the environmental
Google-Fonts fetch); every dashboard page has loading + error states;
locale key parity is complete (660 keys × en/ru/tg, 0 empty). The items
below are real. The biggest ones are two auth gaps and a large design-token
drift in the `(dashboard)`/`(onboarding)` pages.

---

## Critical (page crashes or auth broken)

_No page crashes found._ Two auth gaps qualify as "auth broken":

- [ ] Unauthenticated users are not redirected on 10/12 dashboard pages — no `middleware.ts`, `(dashboard)/layout.tsx` doesn't guard; only stories/stories[id] redirect — **fix approach:** add a client `AuthGuard` wrapper (reads `glossa_access`, `router.replace('/login')` if absent) and mount it once in `app/(dashboard)/layout.tsx`, then drop the ad-hoc redirects. (Server `middleware.ts` can't see the token because it lives in localStorage, not a cookie — so guard client-side, or switch tokens to cookies.)
- [ ] Expired-token auto-refresh not implemented — `lib/api.ts` `request()` has no 401 handling; `usersApi.refreshToken()` (api.ts:119) is never called — **fix approach:** in `request()`, on a 401 with a stored refresh token, call the refresh endpoint once, `setTokens()` the new pair, and retry the original request; on refresh failure `clearTokens()` + redirect to `/login`.

---

## Design violations (breaks visual identity)

- [ ] Forbidden CEFR rainbow palette — `app/(dashboard)/stories/page.tsx` L72-75 and `stories/[id]/page.tsx` L140-143 (green/teal/blue/purple/pink/slate) — **fix:** replace the color map with OKLCH tokens (gold accent + muted foreground; differentiate levels by opacity/label, not hue).
- [ ] Telegram-blue accent `#2aabee` — `app/(dashboard)/subscriptions/page.tsx` — **fix:** use gold token for the button fill/border (keep the Telegram glyph, drop the blue).
- [ ] 99 hardcoded non-OKLCH hex values across `(dashboard)`/`(onboarding)` (#94a3b8, #f5f0e8, #64748b, #1a1a1a, #d4cdc0, #f87171, #60a5fa …) — **fix:** map each to the existing CSS tokens (`--foreground`, `--muted-foreground`, `--card`, `--gold`, `--destructive`).
- [ ] 104 border-radius > 6px on cards/buttons/pills (8/10/12/14/20px) — representative: onboarding 218/281/432, first-lesson 133/141/175, features 99, stories[id] 183/190, profile 1034/1054/1293, dashboard 509/588 — **fix:** clamp to the `--radius` token (≤6px); use `var(--radius)` / `rounded-md`.
- [ ] Undefined animation `rgb-edge-move-v` — used by `app/(auth)/layout.tsx` L26,L32, not in `globals.css` — **fix:** either add the vertical keyframe to globals.css, or (preferred, per DESIGN auth spec) replace the auth rainbow strips with the gold ambient treatment.
- [ ] Rainbow RGB edge strips on auth pages — `app/(auth)/layout.tsx` L5-36 inject blue/green/purple; DESIGN reserves RGB edges for the CTA section — **fix:** swap for gold hairline/glow (ties in with the item above). (Medium confidence — confirm intent.)
- [ ] Off-palette CTA gradient `linear-gradient(135deg,#ff6a00,#ee0979)` + `#fff` — `app/features/page.tsx` L122 — **fix:** use the sanctioned amber/gold CTA treatment.
- [ ] Pervasive inline `style={{}}` overriding tokens (hundreds; grammar[id] 75, onboarding 73, subscriptions 60 …) — **fix (larger, do last):** lift repeated inline styles into token-based classes; not required for correctness but this is the root cause of the drift above.

---

## i18n gaps (missing translations or hardcoded strings)

- [ ] 3 undefined keys render as literal text — `stories.failedToFetch`, `stories.notFound`, `stories.somethingWrong` (used in stories pages) — **fix:** add all three to `lib/i18n.ts` with en/ru/tg.
- [ ] Onboarding placement-test bank hardcoded in English — `app/(onboarding)/onboarding/page.tsx` ~L35-44 — **fix:** move questions/options into `lib/i18n.ts` (or a per-locale question set) and render via t().
- [ ] 33 duplicate keys in `lib/i18n.ts` (grammar.*/learning.*, L679-703 & L742-756) — later silently overrides earlier and produces 33 TS1117 errors — **fix:** delete the duplicate blocks (keep one definition each).

---

## Component issues (missing states, wrong API usage)

- [ ] 8 pages use raw `fetch()` + manual token headers instead of `lib/api.ts` — grammar, grammar/[id], stories, stories/[id], languages, languages/[code], dashboard, learning — **fix:** replace with `api.*` / typed `usersApi`-style helpers; removes duplicated auth-header/localStorage code and gives typed responses. (This also makes the auto-refresh fix in Critical apply everywhere for free.)
- [ ] `localStorage('glossa_onboarding_complete')` accessed outside allowed modules — onboarding L97/162, first-lesson L353, dashboard L90 — **fix:** wrap in a tiny allowed helper (e.g. `lib/onboarding.ts`) so localStorage stays centralized per the rule.
- [ ] Loading/error states — none missing (every dashboard page has both). No action.

---

## Minor (console warnings, unused imports)

- [ ] `next.config.mjs` `typescript.ignoreBuildErrors: true` masks all 39 tsc errors — **fix:** set to `false` after the TS items below are resolved, so regressions fail the build.
- [ ] `.error` read on `ApiResult` union without narrowing — `verify-email/page.tsx` L72,L101; `auth-split.tsx` L64,L102 — **fix:** guard with `if (!res.ok)` before reading `res.error`.
- [ ] Duplicate object property — `auth-split.tsx` L258 (TS1117) — **fix:** remove the repeated key.
- [ ] Dead state comparison — `brand-intro.tsx` L42 compares phase to `"done"` which isn't in its type (TS2367) — **fix:** correct the compared literal or the phase union.
- [ ] `--font-sans` token maps to a serif; `app/layout.tsx` L42 `font-sans` class is serif (cosmetic naming) — **fix (optional):** rename token to `--font-body` for clarity.
- [ ] `next.config.mjs` rewrite comment says Django `APPEND_SLASH=False` but backend uses `True` — **fix (doc):** correct the comment.

---

### Notes / scope guards
- Auth-guard + auto-refresh are the highest-impact items and unblock the raw-fetch consolidation.
- The design-token drift is broad but mechanical (color/radius token substitution); the inline-style refactor is the only large-effort item and can be staged last.
- Browser-only checks (console errors, hydration, visual locale switch, live auth flow) still need a real browser + running backend to verify after fixes.
