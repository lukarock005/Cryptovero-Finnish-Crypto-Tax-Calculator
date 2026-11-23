import { describe, expect, it } from 'vitest';
import { transactionFilterOptions } from './filter-options';
import { parseCsv, preview } from './import';

describe('Transaction filter choices', () => {
  it('offers provider, network and asset choices before import', () => {
    const options = transactionFilterOptions([]);
    expect(options.providers).toEqual(expect.arrayContaining(['Coinbase', 'Binance', 'Kraken', 'GMGN']));
    expect(options.networks).toEqual(expect.arrayContaining(['Ethereum', 'Base', 'Solana']));
    expect(options.assets).toEqual(expect.arrayContaining(['BTC', 'ETH', 'SOL', 'USDC', 'USDT', 'EUR']));
  });

  it('preserves custom imported values and removes duplicates and empty entries', () => {
    const csv = parseCsv('timestamp,type,received asset,received amount,platform,network\n2026-01-01,buy,JUP,1,Custom exchange,Custom chain\n2026-01-02,buy,ETH,1,Kraken,Ethereum');
    const transactions = preview(csv.rows, csv.mapping, '', 'unknown').flatMap(row => row.transaction ? [row.transaction] : []);
    const options = transactionFilterOptions(transactions);
    expect(options.providers).toContain('Custom exchange');
    expect(options.networks).toContain('Custom chain');
    expect(options.assets).toContain('JUP');
    expect(options.networks.filter(n => n === 'Ethereum')).toHaveLength(1);
    expect(options.assets).not.toContain('');
  });
});