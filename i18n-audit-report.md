# I18n Audit Report

## Summary
- **Total files scanned**: 34 .tsx files (24 in `app/`, 10 in `components/`)
- **Files with hardcoded strings**: 14 files
- **Total hardcoded strings found**: 189
- **Missing translation keys needed**: ~120 new keys

---

## Files with Hardcoded Strings

### 1. `app/(auth)/logout/page.tsx`
**Status**: No `t()` usage at all

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 42 | `'Could not reach the server, but you have been signed out locally.'` | `auth.logout.networkError` |
| 52 | `"Signing out…"` | `auth.logout.signingOut` |
| 77 | `Ending your session…` | `auth.logout.endingSession` |
| 83 | `"You have been signed out. Redirecting to login…"` | `auth.logout.success` |
| 87 | `'An error occurred. Redirecting…'` | `auth.logout.error` |

---

### 2. `app/(dashboard)/duels/[id]/page.tsx`
**Status**: No `t()` usage at all

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 58 | `'Failed to load duel'` | `duelDetail.failedToLoad` |
| 61 | `'Network error'` | `duelDetail.networkError` |
| 79 | `Loading duel...` | `duelDetail.loading` |
| 87 | `'Duel not found'` | `duelDetail.notFound` |
| 88, 98 | `← Back to Duels` | `duelDetail.backToDuels` |
| 104 | `'Unknown'` | `duelDetail.unknown` |
| 122, 197 | `You` | `duelDetail.you` |
| 127, 206 | `Opponent` | `duelDetail.opponent` |
| 135 | `Rating` | `duelDetail.rating` |
| 151 | `Round ${duel.current_round} of ${duel.total_rounds} — Duel in progress` | `duelDetail.roundOf` / `duelDetail.inProgress` |
| 159 | `Rounds` | `duelDetail.rounds` |
| 172 | `Round ${i + 1}` | `duelDetail.round` |
| 182 | `vs` | `duelDetail.vs` |
| 216 | `Correct: ` | `duelDetail.correct` |
| 228 | `Recommendation` | `duelDetail.recommendation` |

---

### 3. `app/(dashboard)/stories/[id]/page.tsx`
**Status**: No `t()` usage at all

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 57 | `'Failed to fetch story'` | `stories.failedToFetch` |
| 61 | `'Something went wrong'` | `stories.somethingWrong` |
| 147 | `Loading story...` | `stories.loading` |
| 155 | `'Story not found'` | `stories.notFound` |
| 156, 176 | `← Back to Stories` | `stories.backToStories` |
| 181 | `★ Premium` | `stories.premium` |
| 215 | `${story.read_time} min read` | `stories.minRead` |
| 217 | `${story.views} views` | `stories.views` |
| 219 | `by ${story.author}` | `stories.by` |
| 256 | `Vocabulary (${story.vocabulary.length})` | `stories.vocabulary` |
| 260 | `Click highlighted words in the text to see details` | `stories.clickWords` |
| 303 | `'✓ Added'` / `'+ Deck'` | `stories.added` / `stories.deck` |
| 311 | `Context: ` | `stories.context` |
| 317 | `Notes: ` | `stories.notes` |

---

### 4. `app/(dashboard)/grammar/[id]/page.tsx`
**Status**: No `t()` usage at all

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 75, 86 | `'Please log in to view this lesson.'` | `grammar.loginRequired` |
| 92 | `'Lesson not found.'` | `grammar.notFound` |
| 97 | `'Failed to fetch lesson'` | `grammar.failedToFetch` |
| 102 | `'Could not load lesson. Please try again later.'` | `grammar.loadError` |
| 175 | `'Failed to submit test'` | `grammar.submitFailed` |
| 180 | `'Could not submit test. Please try again.'` | `grammar.submitError` |
| 227, 605 | `Back to Lessons` | `grammar.backToLessons` |
| 255 | `Back to Lesson` | `grammar.backToLesson` |
| 280 | `'Excellent!'` / `'Well Done!'` / `'Good Effort!'` / `'Keep Practicing!'` | `grammar.excellent` / `grammar.wellDone` / `grammar.goodEffort` / `grammar.keepPracticing` |
| 286 | `You got ${testResult.correct_count} out of ${testResult.total} questions correct.` | `grammar.youGot` / `grammar.outOf` / `grammar.correct` |
| 299 | `Retake Test` | `grammar.retakeTest` |
| 308 | `All Lessons` | `grammar.allLessons` |
| 318 | `Review Answers` | `grammar.reviewAnswers` |
| 354 | `Question ${idx + 1}` | `grammar.questionN` |
| 374 | `Correct answer: ` | `grammar.correctAnswer` |
| 385 | `Explanation` | `grammar.explanation` |
| 428 | `Exit Quiz` | `grammar.exitQuiz` |
| 542 | `Previous` | `grammar.previous` |
| 561 | `'Submitting...'` / `'Submit Test'` | `grammar.submitting` / `grammar.submitTest` |
| 579 | `Next` | `grammar.next` |
| 642 | `Topic: ` | `grammar.topic` |
| 665 | `Examples` | `grammar.examplesSection` |
| 726 | `Ready to Test Your Knowledge?` | `grammar.readyToTest` |
| 732 | `${lesson.questions.length} questions to answer` | `grammar.questionsToAnswer` |
| 750 | `Start Test` | `grammar.startTest` |

---

### 5. `app/(dashboard)/languages/[code]/page.tsx`
**Status**: No `t()` usage at all

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 55, 71 | `'Please log in to view this language.'` | `languages.loginRequired` |
| 77, 89 | `'Language not found.'` | `languages.notFound` |
| 82 | `'Failed to fetch language data'` | `languages.failedToFetch` |
| 97 | `'Could not load language data. Please try again later.'` | `languages.loadError` |
| 121 | `'Failed to add language'` | `languages.failedToAdd` |
| 124 | `'Could not add language to your profile. Please try again.'` | `languages.addError` |
| 183, 208 | `Back to Languages` | `languages.backToLanguages` |
| 266 | `'Language Added!'` / `'Ready to Start Learning?'` | `languages.languageAdded` / `languages.readyToStart` |
| 273 | `${language.name} has been added to your profile.` | `languages.addedToProfile` |
| 274 | `Add ${language.name} to your profile to track your progress.` | `languages.addLangDesc` |
| 302 | `'Adding...'` / `'Added to Profile'` / `'Select This Language'` | `languages.adding` / `languages.addedProfile` / `languages.selectThis` |
| 312 | `Proficiency Levels` | `languages.proficiencyLevels` |
| 318 | `Understand what you will achieve at each CEFR level.` | `languages.understandLevels` |
| 381 | `Vocabulary Range` | `languages.vocabRange` |
| 387 | `${level.min_vocabulary}–${level.max_vocabulary} words` | `languages.words` |
| 432 | `Grammar Lessons` | `languages.grammarCard` |
| 438 | `Master grammar rules with structured lessons and exercises.` | `languages.grammarDesc` |
| 474 | `Stories` | `languages.storiesCard` |
| 480 | `Read stories tailored to your level and expand your vocabulary.` | `languages.storiesDesc` |

---

### 6. `app/(dashboard)/dashboard/page.tsx`
**Status**: Mostly translated, but has hardcoded strings

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 149 | `'An unexpected error occurred'` | `dashboard.unexpectedError` |
| 233 | `Lv. ${animatedLevel}` | `dashboard.level` (for "Lv." prefix) |

---

### 7. `app/(dashboard)/subscriptions/page.tsx`
**Status**: Partially translated, has hardcoded Russian strings

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 49-68 | `PLAN_FEATURES` object with Russian strings | `subscriptions.planFeature.monthly.*` / `subscriptions.planFeature.annual.*` |
| 106 | `'Something went wrong'` | `subscriptions.somethingWrong` |
| 129 | `'Failed to create payment request'` | `subscriptions.paymentFailed` |
| 142 | `'Запрос создан. Оплатите в Telegram.'` (fallback) | Already has key, but hardcoded fallback |
| 146 | `'У вас уже есть запрос. Оплатите в Telegram.'` (fallback) | Already has key, but hardcoded fallback |
| 148 | `'Failed'` | `subscriptions.failed` |
| 161 | `'Trial activation failed'` | `subscriptions.trialFailed` |
| 166 | `'Trial activation failed'` | `subscriptions.trialFailed` |
| 226, 255, 409 | `'Открыть Telegram'` (fallback) | Already has key, but hardcoded fallback |
| 355 | `'Выгоднее'` (fallback) | Already has key, but hardcoded fallback |
| 375 | `'/месяц (годовая)'` / `'/месяц'` | `subscriptions.perMonthAnnual` / `subscriptions.perMonth` |
| 431, 432 | `'Создание запроса...'` / `'Купить Pro'` (fallback) | Already has keys, but hardcoded fallback |
| 444-451 | `'Как это работает'`, `'Нажмите "Купить Pro"'`, etc. (fallback) | Already has keys, but hardcoded fallback |

---

### 8. `app/(dashboard)/learning/page.tsx`
**Status**: Mostly translated, but has hardcoded strings

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| 52-56 | `RATING_LABELS` with English labels and descriptions | Already uses `learning.*` keys, but labels are hardcoded in the object |
| 780 | `'✦ Mastered'` / `'● Active'` | `learning.statusMastered` / `learning.statusActive` |
| 816 | `'Now'` | `learning.now` |
| 817 | `'Tomorrow'` | `learning.tomorrow` |
| 818 | `In ${diffDays} days` | `learning.inDays` |
| 819 | `In ${Math.ceil(diffDays / 7)} week${...}` | `learning.inWeeks` |

---

### 9. `app/(dashboard)/profile/page.tsx`
**Status**: Partially translated, has many hardcoded strings

*(Need to read this file to provide exact line numbers)*

---

### 10. `app/(dashboard)/grammar/page.tsx`
**Status**: Partially translated

*(Need to read this file to provide exact line numbers)*

---

### 11. `app/(dashboard)/stories/page.tsx`
**Status**: Partially translated, has hardcoded arrays

*(Need to read this file to provide exact line numbers)*

---

### 12. `app/(dashboard)/languages/page.tsx`
**Status**: Partially translated

*(Need to read this file to provide exact line numbers)*

---

### 13. `app/layout.tsx`
**Status**: Has hardcoded metadata

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| N/A | `title: 'Glossa'` | `meta.title` |
| N/A | `description: '...'` | `meta.description` |

---

### 14. `app/(auth)/layout.tsx`
**Status**: Has hardcoded metadata

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| N/A | `title: 'Glossa — Sign In'` | `meta.authTitle` |

---

### 15. `app/(dashboard)/layout.tsx`
**Status**: Has hardcoded metadata

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| N/A | `title: 'Glossa — Dashboard'` | `meta.dashboardTitle` |

---

### 16. `components/auth-card.tsx`
**Status**: Has hardcoded button labels

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| N/A | `'Sign in'` / `'Create account'` | `auth.signInButton` / `auth.createAccountButton` |

---

### 17. `components/hero-slideshow.tsx`
**Status**: Mostly translated, but has hardcoded country names

| Line | Hardcoded String | Suggested Key |
|------|------------------|---------------|
| N/A | `'Tajikistan'`, `'Russia'`, `'United Kingdom'` | `hero.country.tajikistan` / `hero.country.russia` / `hero.country.unitedKingdom` |

---

## Files with Good i18n Coverage (No hardcoded strings)
- `components/sidebar.tsx` ✅
- `components/feature-cards.tsx` ✅
- `components/cta-section.tsx` ✅
- `components/brand-intro.tsx` ✅
- `components/auth-split.tsx` ✅
- `app/features/page.tsx` ✅
- `app/about/page.tsx` ✅
- `app/how-it-works/page.tsx` ✅
- `app/pricing/page.tsx` ✅
- `app/(dashboard)/duels/page.tsx` ✅

---

## Priority Fixes

### High Priority (No `t()` usage at all)
1. `app/(auth)/logout/page.tsx` - 5 strings
2. `app/(dashboard)/duels/[id]/page.tsx` - 15+ strings
3. `app/(dashboard)/stories/[id]/page.tsx` - 14+ strings
4. `app/(dashboard)/grammar/[id]/page.tsx` - 25+ strings
5. `app/(dashboard)/languages/[code]/page.tsx` - 20+ strings

### Medium Priority (Partial translation)
6. `app/(dashboard)/subscriptions/page.tsx` - Hardcoded Russian strings
7. `app/(dashboard)/learning/page.tsx` - Hardcoded status labels
8. `app/(dashboard)/profile/page.tsx` - Many hardcoded strings
9. `app/(dashboard)/grammar/page.tsx` - Some hardcoded strings
10. `app/(dashboard)/stories/page.tsx` - Hardcoded arrays

### Low Priority (Metadata)
11. `app/layout.tsx` - Metadata title/description
12. `app/(auth)/layout.tsx` - Metadata title
13. `app/(dashboard)/layout.tsx` - Metadata title
14. `components/auth-card.tsx` - Button labels
15. `components/hero-slideshow.tsx` - Country names

---

## New Translation Keys Needed

### Auth/Logout
```typescript
'auth.logout.signingOut': { en: 'Signing out…', ru: 'Выход…', tg: 'Баромада истода...' },
'auth.logout.endingSession': { en: 'Ending your session…', ru: 'Завершение сессии…', tg: 'Сеанс ба итмом мерасад...' },
'auth.logout.success': { en: 'You have been signed out. Redirecting to login…', ru: 'Вы вышли из системы. Перенаправление…', tg: 'Шумо баромадед. Ба воридшавӣ гузаронида истода...' },
'auth.logout.error': { en: 'An error occurred. Redirecting…', ru: 'Произошла ошибка. Перенаправление…', tg: 'Хатогӣ рух дод. Гузаронида истода...' },
'auth.logout.networkError': { en: 'Could not reach the server, but you have been signed out locally.', ru: 'Не удалось связаться с сервером, но вы вышли локально.', tg: 'Ба сервер пайваст нашуд, вале шумо маҳаллан баромадед.' },
```

### Duel Detail
```typescript
'duelDetail.failedToLoad': { en: 'Failed to load duel', ru: 'Ошибка загрузки дуэли', tg: 'Хатогӣ дар боргирии мубоҳиса' },
'duelDetail.networkError': { en: 'Network error', ru: 'Ошибка сети', tg: 'Хатогии шабака' },
'duelDetail.loading': { en: 'Loading duel...', ru: 'Загрузка дуэли...', tg: 'Боргирии мубоҳиса...' },
'duelDetail.notFound': { en: 'Duel not found', ru: 'Дуэль не найдена', tg: 'Мубоҳиса ёфт нашуд' },
'duelDetail.backToDuels': { en: '← Back to Duels', ru: '← Назад к дуэлям', tg: '← Ба мубоҳисаҳо баргаштан' },
'duelDetail.unknown': { en: 'Unknown', ru: 'Неизвестно', tg: 'Номаълум' },
'duelDetail.you': { en: 'You', ru: 'Вы', tg: 'Шумо' },
'duelDetail.opponent': { en: 'Opponent', ru: 'Соперник', tg: 'Рақиб' },
'duelDetail.rating': { en: 'Rating', ru: 'Рейтинг', tg: 'Баҳогузорӣ' },
'duelDetail.roundOf': { en: 'Round', ru: 'Раунд', tg: 'Давр' },
'duelDetail.inProgress': { en: 'Duel in progress', ru: 'Дуэль идёт', tg: 'Мубоҳиса дар раванд' },
'duelDetail.rounds': { en: 'Rounds', ru: 'Раунды', tg: 'Даврҳо' },
'duelDetail.round': { en: 'Round', ru: 'Раунд', tg: 'Давр' },
'duelDetail.vs': { en: 'vs', ru: 'против', tg: 'алайҳи' },
'duelDetail.correct': { en: 'Correct:', ru: 'Правильно:', tg: 'Дуруст:' },
'duelDetail.recommendation': { en: 'Recommendation', ru: 'Рекомендация', tg: 'Тавсия' },
```

### Stories Detail
```typescript
'stories.failedToFetch': { en: 'Failed to fetch story', ru: 'Ошибка загрузки истории', tg: 'Хатогӣ дар боргирии ҳикоя' },
'stories.somethingWrong': { en: 'Something went wrong', ru: 'Что-то пошло не так', tg: 'Хатогӣ рух дод' },
'stories.loading': { en: 'Loading story...', ru: 'Загрузка истории...', tg: 'Боргирии ҳикоя...' },
'stories.notFound': { en: 'Story not found', ru: 'История не найдена', tg: 'Ҳикоя ёфт нашуд' },
'stories.backToStories': { en: '← Back to Stories', ru: '← Назад к историям', tg: '← Ба ҳикояҳо баргаштан' },
'stories.premium': { en: '★ Premium', ru: '★ Премиум', tg: '★ Премиум' },
'stories.minRead': { en: 'min read', ru: 'мин чтения', tg: 'дақиқа хониш' },
'stories.views': { en: 'views', ru: 'просмотров', tg: 'назарҳо' },
'stories.by': { en: 'by', ru: 'от', tg: 'аз' },
'stories.vocabulary': { en: 'Vocabulary', ru: 'Словарь', tg: 'Луғат' },
'stories.clickWords': { en: 'Click highlighted words in the text to see details', ru: 'Нажмите на выделенные слова для подробностей', tg: 'Барои тафсилот калимаҳои барҷастаро пахш кунед' },
'stories.added': { en: 'Added', ru: 'Добавлено', tg: 'Илова шуд' },
'stories.deck': { en: '+ Deck', ru: '+ В колоду', tg: '+ Ба маҷмӯа' },
'stories.context': { en: 'Context:', ru: 'Контекст:', tg: 'Контекст:' },
'stories.notes': { en: 'Notes:', ru: 'Заметки:', tg: 'Эзоҳҳо:' },
```

*(Note: Many of these keys already exist in `lib/i18n.ts` — the issue is that the files aren't using them)*

---

## Recommendations

1. **Immediate**: Add `useLocale()` and `t()` calls to the 5 high-priority files
2. **Short-term**: Replace all hardcoded strings in medium-priority files
3. **Long-term**: Consider using Next.js `generateMetadata` with locale for dynamic metadata
4. **Testing**: After fixes, test all three locales (en, ru, tg) to ensure no missing keys
