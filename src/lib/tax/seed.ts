import Decimal from 'decimal.js';
import type { Transaction } from './engine';

export type SeedModel = 'locked' | 'tranches';
export type SeedUnlock = { id: string; date: string; amount: string };
export type SeedInvestment = {
  id: string;
  project: string;
  token: string;
  network: string;
  contract: string;
  payDate: string;
  payEur: string;
  payCurrency: 'USDC' | 'USDT';
  payCryptoAmount: string;
  agreedTokens: string;
  launchDate: string;
  model: SeedModel;
  initialUnlockPct: string;
  unlockMonths: number;
  received: SeedUnlock[];
  notes: string;
  exportedPayment: boolean;
  exportedUnlockIds: string[];
};

const dec = (s: string) => { try { return new Decimal(s || '0'); } catch { return new Decimal(0); } };

export function unitCost(inv: SeedInvestment): Decimal | null {
  const tokens = dec(inv.agreedTokens);
  if (tokens.lte(0)) return null;
  return dec(inv.payEur).div(tokens);
}

export function receivedTotal(inv: SeedInvestment): Decimal {
  return inv.received.reduce((sum, u) => sum.plus(dec(u.amount)), new Decimal(0));
}

export function remainingToReceive(inv: SeedInvestment): Decimal {
  return Decimal.max(dec(inv.agreedTokens).minus(receivedTotal(inv)), new Decimal(0));
}

export type PlannedUnlock = { date: string; amount: string };

export function vestingSchedule(inv: SeedInvestment): PlannedUnlock[] {
  const total = dec(inv.agreedTokens);
  if (total.lte(0) || !inv.launchDate) return [];
  const launch = new Date(inv.launchDate);
  if (Number.isNaN(launch.getTime())) return [];
  const initialPct = Decimal.min(Decimal.max(dec(inv.initialUnlockPct), new Decimal(0)), new Decimal(100));
  const initial = total.mul(initialPct).div(100);
  const rest = total.minus(initial);
  const months = Math.max(0, Math.floor(inv.unlockMonths));
  const rows: PlannedUnlock[] = [];
  if (initial.gt(0)) rows.push({ date: launch.toISOString(), amount: initial.toString() });
  if (rest.gt(0) && months > 0) {
    const perMonth = rest.div(months);
    for (let i = 1; i <= months; i++) {
      const d = new Date(launch);
      d.setUTCMonth(d.getUTCMonth() + i);
      const amount = i === months ? rest.minus(perMonth.mul(months - 1)) : perMonth;
      rows.push({ date: d.toISOString(), amount: amount.toString() });
    }
  } else if (rest.gt(0)) {
    rows.push({ date: launch.toISOString(), amount: rest.toString() });
  }
  return rows;
}

function baseTransaction(inv: SeedInvestment, id: string, timestamp: string): Transaction {
  return {
    id, timestamp, type: 'buy',
    sentAsset: '', sentAmount: '', receivedAsset: '', receivedAmount: '',
    fee: '', feeCurrency: '', eur: '',
    platform: inv.project || 'Seed-sijoitus', network: inv.network, hash: '', wallet: '',
    contract: '', sentContract: '', jurisdiction: 'foreign',
    priceSource: 'Seed-sijoituksen hankintahinta', priceTimestamp: '',
    suspicious: false, excluded: false, reviewed: true,
    comment: `Seed-sijoitus: ${inv.project}`, warnings: [],
  };
}

export function paymentTransaction(inv: SeedInvestment): Transaction {
  const t = baseTransaction(inv, `seed-${inv.id}-payment`, inv.payDate);
  return {
    ...t, type: 'sell',
    sentAsset: inv.payCurrency, sentAmount: inv.payCryptoAmount,
    eur: inv.payEur, network: inv.network,
    comment: `Seed-sijoituksen maksu: ${inv.project}`,
  };
}

export function buyTransactions(inv: SeedInvestment): Transaction[] {
  const unit = unitCost(inv);
  if (unit === null) return [];
  const makeBuy = (id: string, date: string, amount: string): Transaction => ({
    ...baseTransaction(inv, id, date),
    receivedAsset: inv.token, receivedAmount: amount,
    eur: unit.mul(dec(amount)).toDecimalPlaces(8).toString(),
    contract: inv.contract,
  });
  if (inv.model === 'locked') {
    return inv.exportedUnlockIds.includes('launch') ? [] : [makeBuy(`seed-${inv.id}-buy-launch`, inv.launchDate, inv.agreedTokens)];
  }
  return inv.received
    .filter(u => !inv.exportedUnlockIds.includes(u.id))
    .map(u => makeBuy(`seed-${inv.id}-buy-${u.id}`, u.date, u.amount));
}

export function exportableTransactions(inv: SeedInvestment): Transaction[] {
  const rows: Transaction[] = [];
  if (!inv.exportedPayment && inv.payDate && dec(inv.payCryptoAmount).gt(0) && dec(inv.payEur).gt(0)) rows.push(paymentTransaction(inv));
  rows.push(...buyTransactions(inv));
  return rows;
}

export function markExported(inv: SeedInvestment): SeedInvestment {
  const unlockIds = inv.model === 'locked'
    ? [...new Set([...inv.exportedUnlockIds, 'launch'])]
    : [...new Set([...inv.exportedUnlockIds, ...inv.received.map(u => u.id)])];
  return { ...inv, exportedPayment: true, exportedUnlockIds: unlockIds };
}

export function newSeedInvestment(): SeedInvestment {
  return {
    id: crypto.randomUUID(), project: '', token: '', network: '', contract: '',
    payDate: '', payEur: '', payCurrency: 'USDC', payCryptoAmount: '',
    agreedTokens: '', launchDate: '', model: 'locked',
    initialUnlockPct: '10', unlockMonths: 12,
    received: [], notes: '', exportedPayment: false, exportedUnlockIds: [],
  };
}
