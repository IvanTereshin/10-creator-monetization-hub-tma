export type PlanId = 'free' | 'supporter' | 'premium';
export type TabId = 'profile' | 'plans' | 'purchases' | 'studio';
export type ReceiptKind = 'subscription' | 'product' | 'donation';

export interface CreatorProfile {
  name: string;
  handle: string;
  title: string;
  bio: string;
  stats: Array<{ label: string; value: string }>;
  tags: string[];
}

export interface Plan {
  id: PlanId;
  title: string;
  price: number;
  period: string;
  description: string;
  perks: string[];
  recommended?: boolean;
}

export interface ContentItem {
  id: string;
  title: string;
  preview: string;
  body: string;
  access: PlanId;
  readTime: string;
  status: 'open' | 'locked';
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  includes: string[];
  asset: 'product' | 'membership';
}

export interface Receipt {
  id: string;
  kind: ReceiptKind;
  title: string;
  amount: number;
  createdAt: string;
  provider: 'Mock Telegram Stars';
}

export interface AppState {
  activePlan: PlanId;
  purchasedProductIds: string[];
  receipts: Receipt[];
  channelAccessGranted: boolean;
  donationsTotal: number;
  lastDonationMessage?: string;
}
