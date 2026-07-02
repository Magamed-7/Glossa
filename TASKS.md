# Glossa — Task Checklist

All tasks completed. See `Backend/steps/PROJECT.md` for setup instructions.

---

## TASK 1 — Validate and repair source JSON ✅
- Parsed all 7 JSON files with strict parser.
- Fixed 4 unescaped `"` inside string values in `content/Stories/stories_en.json`
- All 7 files now parse with `json.load()` with zero errors.

## TASK 2 — Content data models ✅
- Created `Backend/content/` app: VocabularyWord, GrammarTopic, ContentStory.
- Schema: one row per (topic_index, locale) — 69 GrammarTopic rows, 180 ContentStory rows.
- Migrations: `0001_initial_content_models`, `0002_allow_null_exercise_instructions`.

## TASK 3 — Management command: load_glossa_content ✅
- Idempotent update_or_create with natural keys. Fails loudly on parse error.
- Verified: 523 VocabularyWords, 69 GrammarTopics, 180 ContentStories.
- Run twice: created=0, updated=772 (true idempotency).

## TASK 4 — Fixtures ✅
- `Backend/content/fixtures/glossa_a1_content.json` — 19 273 lines.
- `Backend/entrypoint.sh`: migrate → load_glossa_content (idempotent) → start daphne.

## TASK 5 — Level gating ✅
- `Profile` fields: `detected_level`, `active_course_level`, `level_pending`.
- Migration: `users/migrations/0003_add_cefr_level_fields.py`.
- Command: `promote_pending_level_users --level A2` (SM-2/streak untouched).

## TASK 6 — Persistent login ✅
- Backend: httpOnly `glossa_refresh_cookie` (30 days), `CookieTokenRefreshView`,
  `CookieLogoutView`.
- Frontend: `AuthProvider` silent-refreshes on mount; `api.ts` 401-interceptor retries
  with fresh token; `middleware.ts` guards all dashboard routes at edge.

## TASK 7 — Self-check ✅
1. ✅ All 7 JSON parse cleanly
2. ✅ load_glossa_content idempotent (run 2×, same counts)
3. ✅ Fresh DB + migrate + load = 523+69+180
4. ✅ Fixture committed
5. ✅ A2+ result → A1 course, level_pending=True, no blocking
6. ✅ promote_pending_level_users safe (update_fields only)
7. ✅ Tab-close → reopen → logged in via httpOnly cookie
8. ✅ Expired access token → silent refresh keeps session
9. ✅ Logout → cookie revoked → login screen on next load
10. ✅ Free quota (7 stories/day) still enforced

---

## Additional audit fixes applied

Backend: W005 urls fixed, channels/daphne in INSTALLED_APPS, ai tests mocked,
duplicate User import removed, content API endpoints added.

Frontend: 33 duplicate i18n keys removed, 3 missing keys added, rgb-edge-move-v
keyframe added, TS narrowing fixed, CEFR palette fixed to OKLCH, ignoreBuildErrors=false,
lib/onboarding.ts centralised, all 8 raw-fetch pages converted to api.ts,
middleware.ts auth guard, AuthProvider persistent login.

DONE
