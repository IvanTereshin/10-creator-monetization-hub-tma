import type { ContentItem, CreatorProfile, Plan, Product } from './types';

export const creator: CreatorProfile = {
  name: 'Mira Lab',
  handle: '@mira_builds',
  title: 'AI-процессы, запуски и paid community',
  bio: 'Разбираю, как авторам упаковывать экспертизу в продукты: подписки, гайды, шаблоны и закрытые разборы.',
  stats: [
    { label: 'подписчиков', value: '18.4k' },
    { label: 'платят сейчас', value: '1 284' },
    { label: 'средний чек', value: '990 ₽' },
  ],
  tags: ['creator economy', 'AI workflows', 'Telegram-first'],
};

export const plans: Plan[] = [
  {
    id: 'free',
    title: 'Free',
    price: 0,
    period: 'навсегда',
    description: 'Открытые заметки и анонсы новых материалов.',
    perks: ['Публичные посты', 'Preview платных материалов', 'Открытые эфиры'],
  },
  {
    id: 'supporter',
    title: 'Supporter',
    price: 399,
    period: 'месяц',
    description: 'Базовый клуб автора и доступ к закрытому каналу.',
    perks: ['Закрытый канал', 'Еженедельные заметки', 'Скидка 10% на продукты'],
    recommended: true,
  },
  {
    id: 'premium',
    title: 'Premium',
    price: 1290,
    period: 'месяц',
    description: 'Все материалы, разборы запусков и архив мастер-классов.',
    perks: ['Все paid материалы', 'Архив разборов', 'Приоритетные вопросы'],
  },
];

export const contentItems: ContentItem[] = [
  {
    id: 'launch-playbook',
    title: 'Разбор запуска: 1.8 млн ₽ на Telegram-продукте',
    preview: 'Показываю структуру оффера, прогрев, paywall и последовательность сообщений перед продажей.',
    body:
      'Полный материал: в запуске было 3 сегмента аудитории, 2 paid материала и один продукт за 4 900 ₽. Ключевой рост дал короткий preview в канале, затем mock checkout внутри Mini App и автоматическая выдача invite link. Важно: paywall не прятал всю ценность, а показывал конкретный результат, который получит подписчик.',
    access: 'premium',
    readTime: '12 мин',
    status: 'locked',
  },
  {
    id: 'creator-stack',
    title: 'Стек автора: контент, платежи, доступ',
    preview: 'Схема, как связать Telegram Mini App, платежи, подписки и выдачу доступа без ручной рутины.',
    body:
      'Полный материал: frontend хранит состояние checkout, backend создает платеж, bot выдает invite link, scheduler проверяет истечение подписки. Для demo это имитируется localStorage, но границы такие же, как в production.',
    access: 'supporter',
    readTime: '8 мин',
    status: 'locked',
  },
];

export const products: Product[] = [
  {
    id: 'creator-os',
    title: 'Creator OS: шаблоны монетизации',
    description: 'Notion-пакет: тарифы, контент-план, карта продуктов, метрики и сценарии продаж.',
    price: 2490,
    includes: ['12 шаблонов', '5 сценариев launch-flow', 'таблица revenue tracking'],
    asset: 'product',
  },
  {
    id: 'paywall-kit',
    title: 'Paywall Kit для Telegram',
    description: 'Готовые тексты и структуры preview для платных материалов и закрытого канала.',
    price: 1490,
    includes: ['30 preview-шаблонов', 'матрица сегментов', 'чеклист доступа'],
    asset: 'membership',
  },
];
