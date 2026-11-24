import { describe, expect, it } from 'vitest';
import { buyTransactions, exportableTransactions, markExported, newSeedInvestment, remainingToReceive, unitCost, vestingSchedule, type SeedInvestment } from './seed';
import { calculate, type Transaction } from './engine';
import { localWorkspaceSchema } from './local-workspace';

const base = (patch: Partial<SeedInvestment>): SeedInvestment => ({
  ...newSeedInvestment(),
  id: 'inv1', project: 'Nova Protocol', token: 'NOVA', network: 'Ethereum',
  payDate: '2026-01-15T10:00:00.000Z', payEur: '2000', payCurrency: 'USDC', payCryptoAmount: '2100',
  agreedTokens: '10000', launchDate: '2026-03-01T00:00:00.000Z',
  initialUnlockPct: '10', unlockMonths: 12,
  ...patch,
});

describe('seed investments', () => {
  it('allocates the paid EUR amount as the per-token acquisition cost', () => {
    expect(unitCost(base({}))?.toString()).toBe('0.2');
  });

  it('plans the initial unlock at launch and the rest monthly', () => {
    const schedule = vestingSchedule(base({}));
    expect(schedule).toHaveLength(13);
    expect(schedule[0]?.amount).toBe('1000');
    expect(schedule[1]?.amount).toBe('750');
    const total = schedule.reduce((s, r) => s + Number(r.amount), 0);
    expect(total).toBeCloseTo(10000, 8);
  });

  it('exports the USDC payment as a sell and a locked allocation as one buy at launch', () => {
    const inv = base({ model: 'locked' });
    const rows = exportableTransactions(inv);
    expect(rows).toHaveLength(2);
    const [payment, buy] = rows;
    expect(payment?.type).toBe('sell');
    expect(payment?.sentAsset).toBe('USDC');
    expect(payment?.sentAmount).toBe('2100');
    expect(payment?.eur).toBe('2000');
    expect(buy?.type).toBe('buy');
    expect(buy?.receivedAsset).toBe('NOVA');
    expect(buy?.receivedAmount).toBe('10000');
    expect(Number(buy?.eur)).toBeCloseTo(2000, 6);
    expect(buy?.timestamp).toBe('2026-03-01T00:00:00.000Z');
  });

  it('never exports the same payment or unlock twice', () => {
    const inv = markExported(base({ model: 'locked' }));
    expect(exportableTransactions(inv)).toHaveLength(0);
  });

  it('exports each received tranche with its proportional acquisition cost', () => {
    const inv = base({ model: 'tranches', received: [
      { id: 'u1', date: '2026-03-01T00:00:00.000Z', amount: '1000' },
      { id: 'u2', date: '2026-04-01T00:00:00.000Z', amount: '750' },
    ], exportedPayment: true });
    const buys = buyTransactions(inv);
    expect(buys).toHaveLength(2);
    expect(Number(buys[0]?.eur)).toBeCloseTo(200, 6);
    expect(Number(buys[1]?.eur)).toBeCloseTo(150, 6);
    expect(remainingToReceive(inv).toString()).toBe('8250');
    const again = buyTransactions({ ...inv, exportedUnlockIds: ['u1', 'u2'] });
    expect(again).toHaveLength(0);
  });

  it('feeds the engine: seed tokens sell against the seed acquisition cost, not zero', () => {
    const inv = markExported(base({ model: 'locked' }));
    const rows = exportableTransactions(base({ model: 'locked' }));
    const usdcBuy: Transaction = { ...rows[0]!, id: 'usdc-buy', type: 'buy', timestamp: '2026-01-01T00:00:00.000Z', sentAsset: '', sentAmount: '', receivedAsset: 'USDC', receivedAmount: '2100', eur: '2000', comment: '', platform: 'Coinbase' };
    const novaSell: Transaction = { ...rows[1]!, id: 'nova-sell', type: 'sell', timestamp: '2026-09-01T00:00:00.000Z', sentAsset: 'NOVA', sentAmount: '5000', receivedAsset: '', receivedAmount: '', eur: '3000' };
    const results = calculate([usdcBuy, ...rows, novaSell], 2026);
    const payment = results.find(r => r.transaction.id === 'seed-inv1-payment');
    expect(payment?.gain).toBeCloseTo(0, 2);
    const sale = results.find(r => r.transaction.id === 'nova-sell');
    expect(sale?.cost).toBeCloseTo(1000, 2);
    expect(sale?.gain).toBeCloseTo(2000, 2);
    expect(inv.exportedPayment).toBe(true);
  });

  it('parses workspaces saved before seed investments existed', () => {
    const old = { version: 1, transactions: [], files: [], audit: [] };
    expect(localWorkspaceSchema.parse(old).seeds).toEqual([]);
  });
});
