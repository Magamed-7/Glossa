# Glossa — Changelog

> Все изменения, внесённые AI-агентом в проект Glossa.

---

## 1. Авторизация

- **Объединённая страница login/register** (`components/auth-split.tsx`) — одна страница с анимированным переключением между режимами
- **Split-panel дизайн** — форма слева, приветственный текст справа
- **JWT авторизация** — access token (5 мин) + refresh (14 дней), хранение в localStorage
- **Полноэкранный режим** — AuthSplit без max-width и border-radius
- **Golden wipe переход** — полный экран золотого градиента при нажатии кнопки (1.2s sweep + 1s fade)

---

## 2. Дизайн и стили

- **OKLCH палитра** — золотой акцент `oklch(0.72 0.12 65)`, тёмный фон `oklch(0.07 0.008 265)`
- **Шрифты** — Playfair Display (заголовки) + Cormorant Garamond (текст)
- **Яркие серые текста** — все `oklch(0.3x-0.4x)` заменены на `0.5x` для читаемости
- **CSS анимации** — glow-pulse, flame-pulse, float, shimmer, confetti-fall, badge-glow, spin, battle-pulse и др.

---

## 3. i18n — Три языка

- **Словарь переводов** (`lib/i18n.ts`) — 400+ ключей для en/ru/tg
- **React контекст** (`lib/locale-context.tsx`) — `useLocale()` хук, localStorage persistence
- **Обёрнуто в layout** — `app/layout.tsx` → `<LocaleProvider>`
- **Переведены все страницы:**
  - Sidebar (навигация, Sign Out)
  - Dashboard (приветствие, статистика, roadmap, активность)
  - Learning Deck (загрузка, карточки, ReviewMode, AddWordForm, WordList)
  - Grammar (фильтры, статусы, прогресс)
  - Stories (фильтры, карточки, премиум бейджи)
  - Duels (создание, история, статусы)
  - Languages (поиск, фильтры, CEFR уровни)
  - Subscriptions (тарифы, триал, история)
  - Profile (все вкладки, формы, сообщения)
  - Auth (login/register/verify-email)
  - CTA секция (заголовки, кнопки, footer)

---

## 4. Подписки — Telegram оплата

### Модель `PaymentRequest`
- `user` — FK на User
- `plan` — FK на Plan
- `amount`, `currency` (TJS)
- `status` — pending/confirmed/rejected
- `admin_note` — заметка админа
- `confirmed_by` — кто подтвердил
- `confirmed_at` — когда подтвердил

### API эндпоинты
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/subscriptions/payment-request/` | Создать запрос на оплату |
| GET | `/api/subscriptions/payment-request/my/` | Проверить статус запроса |

### Django Admin
- **PaymentRequestAdmin** — список с фильтрами, поиском
- **Действия:** "✅ Подтвердить выбранные" / "❌ Отклонить выбранные"
- При подтверждении: создаётся Subscription (active) + PaymentEvent (success)

### Фронтенд
- Кнопка "Купить Pro" → создаёт запрос → открывает `https://t.me/6080339142`
- Баннер ожидающего запроса с инструкциями
- Секция "Как это работает" (4 шага)
- Кнопка "Открыть Telegram" (с иконкой Telegram)

### Flow
```
Пользователь → "Купить Pro" → Запрос создан → Telegram открыт →
Пишет админу → Админ даёт номер карты → Пользователь переводит →
Админ → Django admin → "Подтвердить" → Подписка активирована
```

---

## 5. Backend фиксы

- **REDIS_URL закомментирован** — `.env` для локальной разработки
- **APPEND_SLASH = True** — исправлены POST-запросы без слеша
- **Исправлены token ключи** — `glossa_access`/`glossa_refresh`
- **Исправлены неправильные API эндпоинты** — фронт обращался к несуществующим URL
- **CEFR levels как вложенные объекты** — `CEFRLevelSerializer(many=True)`
- **Border longhand вместо shorthand** — все `borderWidth`/`borderStyle`/`borderColor`

---

## 6. Frontend страницы — Анимации

### Dashboard
- Анимированные счётчики XP/уровня
- Свечение streak карточки
- Staggered entrance для roadmap карточек
- Shimmer loading

### Learning Deck
- Staggered entrance для due-чипсов
- Card glow при hover
- Confetti при завершении сессии
- Flip анимация карточек

### Grammar
- Staggered entrance карточек
- Glow для пройденных бейджей

### Stories
- Staggered entrance карточек
- Hover box-shadow

### Duels
- Battle-ready pulse на "Find Opponent"
- Staggered history карточки
- Win/loss border accent

---

## 7. Что осталось (Backlog)

- [ ] Stripe интеграция (отложено — сейчас Telegram оплата)
- [ ] Landing page компоненты: `hero-slideshow.tsx`, `feature-cards.tsx`, `brand-intro.tsx` — непереведённые строки
- [ ] Админ dashboard (отдельная Next.js страница для подтверждения платежей)
- [ ] UsageQuota — дневные/недельные лимиты Free тарифа
- [ ] Celery Beat — автоматический сброс квот
- [ ] WebSocket для дуэлей и уведомлений
- [ ] AI функции (Claude API интеграция)
- [ ] Telegram бот для напоминаний

---

## Структура проекта

```
Glossa/
├── Backend/
│   ├── subscriptions/
│   │   ├── models.py          # Plan, Subscription, PaymentEvent, TrialPeriod, PaymentRequest
│   │   ├── views.py           # PlanList, UserSubscription, CreatePayment, DemoPay, Trial, PaymentRequest
│   │   ├── serializers.py     # Все сериализаторы
│   │   ├── admin.py           # Админка с действиями подтверждения
│   │   ├── urls.py            # 7 эндпоинтов
│   │   └── migrations/
│   │       └── 0004_paymentrequest.py
│   └── server/
│       └── settings.py        # APPEND_SLASH=True
├── Frontend/
│   ├── lib/
│   │   ├── i18n.ts            # 400+ ключей переводов
│   │   ├── locale-context.tsx # React контекст
│   │   └── api.ts             # API клиент
│   ├── components/
│   │   ├── auth-split.tsx     # Login/Register
│   │   ├── cta-section.tsx    # CTA с golden wipe
│   │   └── sidebar.tsx        # Навигация
│   ├── app/
│   │   ├── layout.tsx         # LocaleProvider
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── verify-email/page.tsx
│   │   └── (dashboard)/
│   │       ├── dashboard/page.tsx
│   │       ├── learning/page.tsx
│   │       ├── grammar/page.tsx
│   │       ├── stories/page.tsx
│   │       ├── duels/page.tsx
│   │       ├── languages/page.tsx
│   │       ├── subscriptions/page.tsx
│   │       └── profile/page.tsx
│   └── app/globals.css        # CSS анимации
└── CHANGELOG.md               # Этот файл
```
