# План разработки: Creator Monetization Hub TMA

## 1. Идея

Мини-приложение для автора Telegram-канала. Автор продает подписку, отдельные материалы, консультации или цифровые продукты. Пользователь покупает доступ без выхода из Telegram.

## 2. MVP

- Публичная страница автора.
- Тарифы подписки.
- Платные материалы.
- Донат.
- Покупка цифрового продукта.
- Личный кабинет подписчика.
- Кабинет автора: доходы, подписчики, продукты.
- Управление доступом к закрытому каналу.

## 3. Роли

- Подписчик: покупает доступ и смотрит материалы.
- Автор: создает продукты, тарифы и смотрит аналитику.
- Администратор: поддержка и модерация.

## 4. Основные экраны

1. Страница автора: био, преимущества, последние материалы.
2. Тарифы: free, supporter, premium.
3. Paywall: что откроется после оплаты.
4. Материал: preview и полный доступ после покупки.
5. Донат: сумма, сообщение автору.
6. Мои покупки: подписки, продукты, чеки.
7. Кабинет автора: доходы, активные подписчики, churn.
8. Продукты автора: курс, PDF, шаблон, консультация.

## 5. Данные

- `users`: telegram_id, name, username.
- `creator_profiles`: user_id, title, bio, avatar_url, channel_id.
- `plans`: creator_id, title, description, price, period.
- `subscriptions`: user_id, plan_id, status, starts_at, ends_at.
- `content_items`: creator_id, title, preview, body, access_type, price.
- `digital_products`: creator_id, title, description, file_url, price.
- `donations`: creator_id, user_id, amount, message, status.
- `payments`: user_id, target_type, target_id, amount, provider, status.
- `channel_access_grants`: user_id, creator_id, status, expires_at.

## 6. Backend API

- `GET /creators/:id`
- `GET /creators/:id/plans`
- `POST /payments/checkout`
- `GET /me/purchases`
- `GET /content/:id`
- `POST /donations`
- `GET /creator/dashboard`
- `POST /creator/plans`
- `POST /creator/content`
- `POST /creator/products`

## 7. Telegram-интеграция

- Bot menu button: "Клуб автора".
- Telegram Payments или Stars, если подходит сценарий.
- Автоматическая выдача invite link в закрытый канал.
- Проверка окончания подписки.
- Уведомления о продлении и завершении доступа.
- Share paid material preview в чат.

## 8. Технологии

- Frontend: React, Vite, TypeScript.
- Backend: Node.js + Fastify/NestJS.
- DB: PostgreSQL.
- Payments: начать с mock provider, потом Telegram Payments/Stars.
- Bot: grammY или Telegraf.
- Jobs: проверка истекших подписок.

## 9. Этапы

### Этап 1. Профиль автора

- Страница автора.
- Тарифы.
- Демо-контент.

### Этап 2. Покупка и доступ

- Mock checkout.
- Создание подписки.
- Проверка доступа к материалам.

### Этап 3. Кабинет подписчика

- Мои подписки.
- Мои покупки.
- Доступные материалы.

### Этап 4. Кабинет автора

- CRUD тарифов.
- CRUD материалов.
- Доходы и подписчики.

### Этап 5. Telegram access automation

- Invite link в закрытый канал.
- Отзыв доступа после окончания подписки.
- Уведомления.

### Этап 6. Полировка

- Красивые обложки материалов.
- Demo creator profile.
- Скриншоты paywall и покупки.

## 10. Критерии готовности

- Пользователь может купить mock-подписку.
- Paywall корректно открывает/закрывает контент.
- Автор видит подписчиков и доход.
- Бот выдает доступ в канал.
- Истекшая подписка закрывает доступ.
