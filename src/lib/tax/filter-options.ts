import type { Transaction } from './engine';

// These are filter choices, not exchange connections or price-source support.
const providers = ['Coinbase', 'Binance', 'Kraken', 'GMGN', 'Oma lompakko', 'Muu palvelu'];
const networks = ['Bitcoin', 'Ethereum', 'Base', 'Solana', 'Arbitrum', 'Optimism', 'Polygon', 'BNB Smart Chain', 'Avalanche'];
const assets = ['BTC', 'ETH', 'SOL', 'USDC', 'USDT', 'EUR'];

function merge(defaults: string[], imported: string[]) {
  return [...new Set([...defaults, ...imported].filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function transactionFilterOptions(transactions: Transaction[]) {
  return {
    providers: merge(providers, transactions.map(t => t.platform)),
    networks: merge(networks, transactions.map(t => t.network)),
    assets: merge(assets, transactions.flatMap(t => [t.sentAsset, t.receivedAsset])),
  };
}