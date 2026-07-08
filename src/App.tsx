import { useEffect, useMemo, useState } from 'react';
import { contentItems, creator, plans, products } from './data';
import { createReceipt, hasPlanAccess, loadState, saveState } from './store';
import type { AppState, Plan, PlanId, Product, TabId } from './types';

const tabs: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'profile', label: 'Автор', icon: '◆' },
  { id: 'plans', label: 'Тарифы', icon: '★' },
  { id: 'purchases', label: 'Покупки', icon: '✓' },
  { id: 'studio', label: 'Studio', icon: '▣' },
];

const assetPaths = {
  avatar: '/assets/creator-avatar.png',
  product: '/assets/creator-product.png',
  membership: '/assets/creator-membership.png',
  cover: '/assets/creator-cover.png',
};

function formatMoney(value: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short' }).format(new Date(value));
}

function AssetImage({
  src,
  alt,
  className,
  fallbackLabel,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`${className} css-art`} aria-label={alt}>
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [state, setState] = useState<AppState>(() => loadState());
  const [checkout, setCheckout] = useState<string | null>(null);
  const [donationAmount, setDonationAmount] = useState(700);
  const [donationMessage, setDonationMessage] = useState('Спасибо за разборы запусков!');

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activePlan = plans.find((plan) => plan.id === state.activePlan) ?? plans[0];
  const purchasedProducts = products.filter((product) => state.purchasedProductIds.includes(product.id));
  const lockedContent = contentItems.find((item) => !hasPlanAccess(state.activePlan, item.access)) ?? contentItems[0];
  const monthlyRevenue = useMemo(() => {
    const subscriptionRevenue = state.activePlan === 'free' ? 428_600 : state.activePlan === 'supporter' ? 512_200 : 640_900;
    const productRevenue = state.purchasedProductIds.length * 14_900;
    return subscriptionRevenue + productRevenue + state.donationsTotal;
  }, [state.activePlan, state.donationsTotal, state.purchasedProductIds.length]);

  function completeCheckout(plan: Plan) {
    setCheckout(`subscription-${plan.id}`);
    window.setTimeout(() => {
      setState((current) => ({
        ...current,
        activePlan: plan.id,
        channelAccessGranted: plan.id !== 'free',
        receipts:
          plan.price > 0
            ? [createReceipt('subscription', `Подписка ${plan.title}`, plan.price), ...current.receipts]
            : current.receipts,
      }));
      setCheckout(null);
      setActiveTab('purchases');
    }, 520);
  }

  function buyProduct(product: Product) {
    if (state.purchasedProductIds.includes(product.id)) {
      setActiveTab('purchases');
      return;
    }

    setCheckout(`product-${product.id}`);
    window.setTimeout(() => {
      setState((current) => ({
        ...current,
        purchasedProductIds: [product.id, ...current.purchasedProductIds],
        receipts: [createReceipt('product', product.title, product.price), ...current.receipts],
      }));
      setCheckout(null);
      setActiveTab('purchases');
    }, 520);
  }

  function sendDonation() {
    const amount = Math.max(100, donationAmount);
    setCheckout('donation');
    window.setTimeout(() => {
      setState((current) => ({
        ...current,
        donationsTotal: current.donationsTotal + amount,
        lastDonationMessage: donationMessage,
        receipts: [createReceipt('donation', 'Донат автору', amount), ...current.receipts],
      }));
      setCheckout(null);
      setActiveTab('purchases');
    }, 520);
  }

  function resetDemo() {
    const nextState: AppState = {
      activePlan: 'free',
      purchasedProductIds: [],
      receipts: [],
      channelAccessGranted: false,
      donationsTotal: 0,
    };
    setState(nextState);
    setActiveTab('profile');
  }

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <header className="tg-header">
          <button className="icon-button" aria-label="Назад">
            ‹
          </button>
          <div>
            <p>Telegram Mini App</p>
            <strong>Creator Monetization Hub</strong>
          </div>
          <button className="icon-button" aria-label="Закрыть">
            ×
          </button>
        </header>

        <main className="content">
          <section className="status-strip">
            <span className="status-dot" />
            <span>
              Активный доступ: <strong>{activePlan.title}</strong>
            </span>
            <button type="button" onClick={resetDemo}>
              reset
            </button>
          </section>

          {activeTab === 'profile' && (
            <ProfileScreen
              state={state}
              onOpenPlans={() => setActiveTab('plans')}
              onBuyProduct={buyProduct}
              checkout={checkout}
            />
          )}
          {activeTab === 'plans' && (
            <PlansScreen state={state} checkout={checkout} onCheckout={completeCheckout} />
          )}
          {activeTab === 'purchases' && (
            <PurchasesScreen state={state} activePlan={activePlan} purchasedProducts={purchasedProducts} />
          )}
          {activeTab === 'studio' && (
            <StudioScreen
              state={state}
              revenue={monthlyRevenue}
              donationAmount={donationAmount}
              donationMessage={donationMessage}
              checkout={checkout}
              onDonationAmount={setDonationAmount}
              onDonationMessage={setDonationMessage}
              onDonate={sendDonation}
            />
          )}

          {activeTab !== 'studio' && (
            <MaterialReader
              activePlan={state.activePlan}
              checkout={checkout}
              lockedContentId={lockedContent.id}
              onUpgrade={() => setActiveTab('plans')}
            />
          )}
        </main>

        <nav className="bottom-nav" aria-label="Основная навигация">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function ProfileScreen({
  state,
  checkout,
  onOpenPlans,
  onBuyProduct,
}: {
  state: AppState;
  checkout: string | null;
  onOpenPlans: () => void;
  onBuyProduct: (product: Product) => void;
}) {
  return (
    <>
      <section className="creator-card">
        <AssetImage src={assetPaths.cover} alt="Обложка клуба автора" className="cover-art" fallbackLabel="Creator Hub" />
        <div className="creator-main">
          <AssetImage src={assetPaths.avatar} alt="Аватар автора" className="avatar" fallbackLabel="ML" />
          <div>
            <h1>{creator.name}</h1>
            <p>{creator.handle}</p>
          </div>
        </div>
        <h2>{creator.title}</h2>
        <p className="bio">{creator.bio}</p>
        <div className="tag-row">
          {creator.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="stats-grid">
          {creator.stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <button className="primary-action" type="button" onClick={onOpenPlans}>
          Открыть тарифы
        </button>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Платные материалы</h2>
            <p>Preview видно всем, полный текст открывается по тарифу.</p>
          </div>
          <span>{contentItems.length}</span>
        </div>
        <div className="content-list">
          {contentItems.map((item) => {
            const isOpen = hasPlanAccess(state.activePlan, item.access);
            return (
              <article className="material-row" key={item.id}>
                <div>
                  <span className={isOpen ? 'access open' : 'access'}>{isOpen ? 'открыто' : item.access}</span>
                  <h3>{item.title}</h3>
                  <p>{isOpen ? item.body : item.preview}</p>
                </div>
                <span className="read-time">{item.readTime}</span>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Цифровые продукты</h2>
            <p>Mock покупка добавит продукт в кабинет.</p>
          </div>
        </div>
        <div className="product-grid">
          {products.map((product) => {
            const owned = state.purchasedProductIds.includes(product.id);
            return (
              <article className="product-card" key={product.id}>
                <AssetImage
                  src={product.asset === 'product' ? assetPaths.product : assetPaths.membership}
                  alt={product.title}
                  className="product-art"
                  fallbackLabel={product.asset === 'product' ? 'OS' : 'KIT'}
                />
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <ul>
                  {product.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <button type="button" className="secondary-action" onClick={() => onBuyProduct(product)}>
                  {checkout === `product-${product.id}` ? 'Покупка...' : owned ? 'В моих покупках' : `Купить ${formatMoney(product.price)}`}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

function PlansScreen({
  state,
  checkout,
  onCheckout,
}: {
  state: AppState;
  checkout: string | null;
  onCheckout: (plan: Plan) => void;
}) {
  return (
    <section className="section-block plans-screen">
      <div className="section-heading">
        <div>
          <h2>Тарифы клуба</h2>
          <p>Покупка проходит через mock checkout в стиле Telegram Payments/Stars.</p>
        </div>
      </div>

      {plans.map((plan) => {
        const active = state.activePlan === plan.id;
        return (
          <article className={`plan-card ${plan.recommended ? 'recommended' : ''}`} key={plan.id}>
            <div className="plan-topline">
              <div>
                <span>{plan.recommended ? 'лучший старт' : plan.period}</span>
                <h3>{plan.title}</h3>
              </div>
              <strong>{plan.price === 0 ? '0 ₽' : formatMoney(plan.price)}</strong>
            </div>
            <p>{plan.description}</p>
            <ul>
              {plan.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
            <button className={active ? 'secondary-action' : 'primary-action'} type="button" onClick={() => onCheckout(plan)}>
              {checkout === `subscription-${plan.id}` ? 'Оплата...' : active ? 'Активен' : plan.price === 0 ? 'Перейти на Free' : 'Оплатить mock'}
            </button>
          </article>
        );
      })}
    </section>
  );
}

function PurchasesScreen({
  state,
  activePlan,
  purchasedProducts,
}: {
  state: AppState;
  activePlan: Plan;
  purchasedProducts: Product[];
}) {
  return (
    <>
      <section className="section-block access-panel">
        <div className="section-heading">
          <div>
            <h2>Мои покупки</h2>
            <p>Здесь видны подписка, продукты, чеки и доступ в закрытый канал.</p>
          </div>
        </div>
        <div className="purchase-summary">
          <div>
            <span>Подписка</span>
            <strong>{activePlan.title}</strong>
          </div>
          <div>
            <span>Продукты</span>
            <strong>{purchasedProducts.length}</strong>
          </div>
          <div>
            <span>Чеки</span>
            <strong>{state.receipts.length}</strong>
          </div>
        </div>
        <div className={state.channelAccessGranted ? 'channel-card granted' : 'channel-card'}>
          <div>
            <span>{state.channelAccessGranted ? 'access granted' : 'access locked'}</span>
            <h3>Закрытый канал Mira Lab Club</h3>
            <p>
              {state.channelAccessGranted
                ? 'Invite link выдан: t.me/+demo_creator_club_access'
                : 'Оплатите Supporter или Premium, чтобы получить invite link.'}
            </p>
          </div>
          <strong>{state.channelAccessGranted ? '✓' : '⌁'}</strong>
        </div>
      </section>

      <section className="section-block">
        <h2>Купленные продукты</h2>
        {purchasedProducts.length > 0 ? (
          <div className="compact-list">
            {purchasedProducts.map((product) => (
              <div className="compact-row" key={product.id}>
                <div>
                  <strong>{product.title}</strong>
                  <span>Файл готов к скачиванию в Telegram</span>
                </div>
                <button type="button">Открыть</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">Пока нет продуктов. Купите шаблон или Paywall Kit на странице автора.</p>
        )}
      </section>

      <section className="section-block">
        <h2>Чеки</h2>
        {state.receipts.length > 0 ? (
          <div className="receipt-list">
            {state.receipts.map((receipt) => (
              <div className="receipt-row" key={receipt.id}>
                <div>
                  <strong>{receipt.title}</strong>
                  <span>
                    {receipt.provider} · {formatDate(receipt.createdAt)}
                  </span>
                </div>
                <b>{formatMoney(receipt.amount)}</b>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">Чеки появятся после mock checkout.</p>
        )}
      </section>
    </>
  );
}

function StudioScreen({
  state,
  revenue,
  donationAmount,
  donationMessage,
  checkout,
  onDonationAmount,
  onDonationMessage,
  onDonate,
}: {
  state: AppState;
  revenue: number;
  donationAmount: number;
  donationMessage: string;
  checkout: string | null;
  onDonationAmount: (value: number) => void;
  onDonationMessage: (value: string) => void;
  onDonate: () => void;
}) {
  return (
    <>
      <section className="studio-hero">
        <div>
          <span>кабинет автора</span>
          <h1>{formatMoney(revenue)}</h1>
          <p>MRR demo с учетом подписок, продуктов и донатов.</p>
        </div>
        <div className="mini-chart" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </section>

      <section className="metrics-grid">
        <div>
          <span>Subscribers</span>
          <strong>{state.activePlan === 'premium' ? '1 392' : '1 284'}</strong>
          <small>+8.2%</small>
        </div>
        <div>
          <span>Churn</span>
          <strong>3.8%</strong>
          <small>-0.6%</small>
        </div>
        <div>
          <span>Products</span>
          <strong>{products.length}</strong>
          <small>{state.purchasedProductIds.length} sold in demo</small>
        </div>
        <div>
          <span>Access grants</span>
          <strong>{state.channelAccessGranted ? 'active' : 'locked'}</strong>
          <small>invite simulation</small>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Донат автору</h2>
            <p>Пользователь выбирает сумму, пишет сообщение и видит success в покупках.</p>
          </div>
        </div>
        <div className="donation-box">
          <label>
            Сумма
            <input
              type="number"
              min="100"
              step="50"
              value={donationAmount}
              onChange={(event) => onDonationAmount(Number(event.target.value))}
            />
          </label>
          <label>
            Сообщение
            <textarea value={donationMessage} onChange={(event) => onDonationMessage(event.target.value)} rows={3} />
          </label>
          <button className="primary-action" type="button" onClick={onDonate}>
            {checkout === 'donation' ? 'Отправка...' : 'Отправить донат'}
          </button>
          {state.lastDonationMessage && <p className="success-note">Последний донат: “{state.lastDonationMessage}”</p>}
        </div>
      </section>

      <section className="section-block">
        <h2>Статусы контента</h2>
        <div className="compact-list">
          {contentItems.map((item) => (
            <div className="compact-row" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <span>Доступ: {item.access}</span>
              </div>
              <button type="button">{hasPlanAccess(state.activePlan, item.access) ? 'Open' : 'Paywall'}</button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function MaterialReader({
  activePlan,
  checkout,
  lockedContentId,
  onUpgrade,
}: {
  activePlan: PlanId;
  checkout: string | null;
  lockedContentId: string;
  onUpgrade: () => void;
}) {
  return (
    <section className="section-block reader-block">
      <div className="section-heading">
        <div>
          <h2>Материал</h2>
          <p>Paywall показывает preview и открывает полный текст после покупки.</p>
        </div>
      </div>
      {contentItems.map((item) => {
        const isOpen = hasPlanAccess(activePlan, item.access);
        const focus = item.id === lockedContentId || isOpen;
        if (!focus) return null;

        return (
          <article className={isOpen ? 'reader-card open' : 'reader-card'} key={item.id}>
            <span className={isOpen ? 'access open' : 'access'}>{isOpen ? 'full access' : `requires ${item.access}`}</span>
            <h3>{item.title}</h3>
            <p>{isOpen ? item.body : item.preview}</p>
            {!isOpen && (
              <div className="paywall-box">
                <strong>Закрытая часть материала</strong>
                <p>Внутри: цифры запуска, структура оффера, сценарии сообщений и карта доступа.</p>
                <button className="primary-action" type="button" onClick={onUpgrade}>
                  {checkout ? 'Checkout active...' : 'Снять paywall'}
                </button>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

export default App;
