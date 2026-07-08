import type { AppState, PlanId, Receipt, ReceiptKind } from './types';

const STORAGE_KEY = 'creator-monetization-hub-demo-state';

export const initialState: AppState = {
  activePlan: 'free',
  purchasedProductIds: [],
  receipts: [],
  channelAccessGranted: false,
  donationsTotal: 0,
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : initialState;
  } catch {
    return initialState;
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createReceipt(kind: ReceiptKind, title: string, amount: number): Receipt {
  return {
    id: `rcpt_${Date.now()}_${Math.random().toString(16).slice(2, 7)}`,
    kind,
    title,
    amount,
    createdAt: new Date().toISOString(),
    provider: 'Mock Telegram Stars',
  };
}

export function planRank(plan: PlanId) {
  return { free: 0, supporter: 1, premium: 2 }[plan];
}

export function hasPlanAccess(activePlan: PlanId, requiredPlan: PlanId) {
  return planRank(activePlan) >= planRank(requiredPlan);
}
