# План развития — Creator Monetization Hub TMA

## Фактическое состояние

Сейчас это frontend-only demo с публичным профилем автора, планами, paywall,
цифровыми продуктами, покупками, receipts, trial/cancel/renew/fail, купонами,
донатами, payment adapter и Studio. Состояние и права доступа хранятся в
`localStorage`.

Это ещё не entitlement system. `Product`, `Order`, `PaymentEvent`, `Entitlement`,
`Subscription` и `Customer` не разделены; UI доверяет `paymentResult.status` и
сразу меняет доступ. Refund меняет только receipt, но не отзывает связанный доступ
или продукт. Нет duplicate/out-of-order webhook handling и тестов. Studio содержит
заранее заданные subscribers/churn/funnel/ARPU, поэтому эти числа нельзя выдавать
за реальные показатели.

## Покупатель, задача и результат

- Покупатель: автор платного Telegram-канала или небольшой образовательный
  creator-бизнес.
- Пользователь: оператор, который продаёт подписку и цифровой продукт и отвечает
  за доступ покупателя.
- Задача: по каждому платежному событию точно выдать, продлить или отозвать только
  связанное право доступа и объяснить состояние клиенту.
- Коммерческий результат: меньше ручной выдачи доступа, дублей и refund-споров;
  измерение — время до access grant, duplicate events, failed payments и support
  cases.
- Граница demo: реальные Stars/СБП/ЮKassa webhooks, bot admin, scheduler и
  `subgate` не подключены; test-mode не списывает деньги.

## Граница с `subgate`

- Creator Hub — operator dashboard: продукты, цены, клиенты, ledger, экономика и
  support context.
- `subgate` — специализированный payment/access backend: provider events,
  entitlement enforcement, invite/revoke и scheduled expiry.
- Интеграция идёт через версионированный event/API contract. Creator Hub не
  дублирует платёжную state machine и не считает browser state источником истины.

## P0 — event-driven entitlement lifecycle

Сделать один end-to-end сценарий подписки: checkout request → provider event →
payment ledger → entitlement → channel access grant/revoke.

- Ввести `Product`, `Price`, `Order`, `PaymentEvent`, `Entitlement`,
  `Subscription`, `Customer` и `AuditEvent`.
- Хранить исходные provider events append-only с уникальным `providerEventId`,
  occurredAt/receivedAt и ссылкой на order.
- Применять события через детерминированный reducer/state machine:
  trial/active/past_due/cancelled/expired/refunded.
- Доступ выдаётся только после подтверждённого server-side payment event; checkout
  response и client state сами по себе доступ не открывают.
- Duplicate возвращает прежний результат. Out-of-order event не откатывает более
  новое состояние без явного transition rule.
- Refund/expiry отзывает только связанные entitlements; bundle и renewal не
  создают дубликаты прав.
- Telegram Stars sandbox подключить через adapter; до этого использовать
  воспроизводимые synthetic webhook fixtures.

### Критерии приёмки P0

- Один `providerEventId` создаёт не более одного ledger effect и entitlement.
- События renewal → старый payment success не откатывают активную подписку.
- Refund продукта отзывает этот продукт, но не независимую подписку; refund
  подписки не удаляет ранее купленный разовый продукт.
- Expiry/revoke имеют audit trail с actor/source, timestamp, reason и target.
- Access reader проверяет entitlement на сервере, а не `activePlan` в браузере.
- Автотесты покрывают success, pending, failed, duplicate, out-of-order, refund,
  expiry, renewal и retry; flow проверен на 390 px и production build.

## P1 — customer support и честная экономика

- Customer profile: orders, payments, entitlements, access grants, support note и
  единый event timeline.
- Failed-payment queue, retry/dunning с opt-out, frequency cap и результатом.
- MRR, conversion, churn и LTV считать только из event ledger; рядом показывать
  период, формулу, источник и метку `synthetic demo`.
- Customer/failed-payment table и ledger сделать главными объектами Studio вместо
  декоративных KPI cards.

## P2 — рост и интеграции

- Сохранить уже работающие coupons/trial и перенести их расчёт на backend; добавить
  referrals и limited offers после P0.
- Версионированный contract с `subgate`, reconciliation job и export.
- Bot invite/revoke, reminders и scheduler только через access adapter.
- Разовые продукты, подписки и bundle с одной системой entitlements.

## Дизайн без ИИ-слопа

- Financial cockpit строится вокруг ledger, customer table и failed queue, а не
  неонового creator-dashboard.
- Удалить или явно маркировать заранее заданные subscribers, churn, funnel, ARPU и
  conversion; число без периода/формулы/источника не показывать.
- Полные состояния: pending, failed, duplicate, out-of-order, refunded, expired,
  reconnect, empty и permission denied.
- Один акцентный цвет, системные статусы, `focus-visible`, reduced motion и
  клавиатурная навигация.
- В subscriber view показывать конкретный unlock и причину закрытого доступа; в
  operator view — событие, которое изменило entitlement.

## GitHub, упаковка и доказательства

- README: `production-shaped portfolio demo`, различие с `subgate`, Stars flow,
  entitlement diagram, synthetic data и честные demo limits.
- Добавить GIF purchase/access/revoke и architecture diagram UI → API → event
  ledger → entitlement → access adapter.
- Добавить `LICENSE`, `.env.example`, CI с lifecycle tests/lint/build, topics,
  Homepage и Release после стабильного P0.
- Не хранить provider secrets или реальные customer/payment data в fixtures и
  Git; browser checkout не называть подтверждённой оплатой.

## Open-source референсы

- [Ghost](https://github.com/TryGhost/Ghost) — взять понятное разделение free/paid
  content, memberships и subscriber-facing states. Не копировать бренд и CMS UI.
- [Polar](https://github.com/polarsource/polar) — взять
  checkout/subscription/trial, discounts, customer account и webhook API
  patterns. Не переносить их merchant-of-record модель без отдельного решения.
- [Lago](https://github.com/getlago/lago) — взять event ledger, entitlements,
  dunning/retries и revenue analytics из событий. Не копировать usage-billing
  scope, который не нужен creator-продукту.
