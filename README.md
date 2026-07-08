# Creator Monetization Hub TMA

Production-ready demo Telegram Mini App для монетизации автора. Первый экран сразу открывает рабочее приложение: профиль автора, платные материалы, тарифы, продукты, донаты, кабинет покупателя и кабинет автора.

Demo сделано без backend и без настоящих платежей. Все действия проходят через mock provider и сохраняются в `localStorage`, поэтому приложение ведет себя как живой продукт в рамках демо.

## Функции

- Telegram Mini App shell, mobile-first layout.
- Публичная страница автора: био, paid materials, social proof.
- Тарифы `Free`, `Supporter`, `Premium`.
- Mock checkout для подписки, продукта и доната.
- Paywall: preview закрытого материала и full content после покупки.
- Цифровые продукты с появлением в "Моих покупках".
- Мои покупки: подписка, продукты, чеки, invite link simulation.
- Кабинет автора: revenue, subscribers, churn, products, content statuses.
- Управление доступом: demo grant закрытого канала после платной подписки.
- Fallback CSS-графика, если PNG-ассеты в `public/assets` отсутствуют.

## Запуск

```bash
npm install
npm run dev
```

Проверка production-сборки:

```bash
npm run lint
npm run build
```

## Demo Flow

1. Откройте приложение и посмотрите профиль автора `Mira Lab`.
2. В блоке материалов увидите preview закрытых материалов.
3. Перейдите в `Тарифы` и купите `Supporter` или `Premium` через mock checkout.
4. Откройте `Покупки`: появится активная подписка, чек и simulated invite link в закрытый канал.
5. Вернитесь на страницу автора: paywall начнет открывать материалы по уровню доступа.
6. Купите цифровой продукт, например `Creator OS`.
7. Перейдите в `Studio`, отправьте донат и проверьте обновление чеков и revenue.
8. Нажмите `reset`, чтобы вернуть demo к начальному состоянию.

## Assets

Приложение ожидает опциональные файлы:

- `public/assets/creator-avatar.png`
- `public/assets/creator-product.png`
- `public/assets/creator-membership.png`
- `public/assets/creator-cover.png`

Если файлов нет или картинка не загрузилась, UI показывает аккуратную CSS fallback-графику без битых изображений.

## Production Notes

Текущий demo provider намеренно хранит состояние в `localStorage`. Для production лучше разделить:

- frontend TMA: React/Vite app, Telegram WebApp SDK, UI-state;
- backend API: пользователи, creator profiles, тарифы, контент, продукты;
- payments service: создание invoice, проверка статуса платежа, webhooks;
- access service: выдача и отзыв invite links;
- scheduler/jobs: окончание подписки, reminders, churn prevention;
- audit log: чеки, grants, revoke events, payment events.

В production нельзя доверять только frontend-state. Доступ к paid content должен проверяться на backend по user id из Telegram init data и подписке в базе.

## Payment Notes

В demo используется `Mock Telegram Stars`. Реальная схема:

- Telegram Payments или Telegram Stars создают invoice.
- Backend получает payment update/webhook.
- Backend создает `payment`, `subscription` или `purchase`.
- Frontend только показывает результат, который вернул backend.
- Все суммы, скидки и права доступа считаются на backend, а не в браузере.

## Telegram Access Automation Notes

Для закрытого канала нужен bot/admin flow:

- bot должен быть администратором закрытого канала;
- после успешной оплаты backend просит bot создать одноразовый invite link;
- link сохраняется как `channel_access_grant`;
- при окончании подписки job отзывает доступ или помечает grant как expired;
- bot отправляет уведомления о продлении, окончании доступа и проблемах оплаты.

В этом demo access grant имитируется полем `channelAccessGranted` и текстом `t.me/+demo_creator_club_access`.

## Структура

- `src/App.tsx` - экраны и пользовательские сценарии.
- `src/data.ts` - реалистичные demo-данные.
- `src/store.ts` - mock provider, `localStorage`, receipts, access helpers.
- `src/types.ts` - TypeScript-модели.
- `src/styles.css` - mobile-first TMA UI.
- `public/assets/README.md` - ожидаемые имена ассетов.
