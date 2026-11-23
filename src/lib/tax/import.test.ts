import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeCsv, parseCsv, preview, timestampValue } from './import';

describe('Uploaded Coinbase demo CSV', () => {
  it('preserves the original UTF-8 BOM for original-file downloads while still parsing rows',()=>{
    const bytes=new Uint8Array([239,187,191,100,97,116,101,44,116,121,112,101,10,50,48,50,54,45,48,49,45,48,49,44,98,117,121]);
    const text=decodeCsv(bytes.buffer);
    expect(text.charCodeAt(0)).toBe(0xFEFF);
    expect(parseCsv(text).header).toEqual(['date','type']);
  });
  it('accepts all 220 rows without notes and retains their original record numbers', () => {
    const text = readFileSync('src/lib/tax/fixtures/coinbase-demo.csv', 'utf8');
    const parsed = parseCsv(text);
    const rows = preview(parsed.rows, parsed.mapping, 'Coinbase', 'unknown', parsed.headerRow);
    expect(rows).toHaveLength(220);
    expect(rows.filter(row => row.error)).toEqual([]);
    expect(rows.filter(row => row.transaction)).toHaveLength(220);
    expect(rows[0]?.record).toBe(2);
    expect(rows[219]?.record).toBe(221);
    expect(rows[0]?.transaction?.timestamp).toBe('2024-01-06T21:11:34.000Z');
    expect(rows[0]?.transaction?.sentAsset).toBe('SOL');
    expect(rows[0]?.transaction?.sentAmount).toBe('0.048628');
  });

  it('converts Coinbase UTC timestamps to browser-independent ISO before Date parsing', () => {
    const NativeDate = globalThis.Date;
    const inputs: unknown[] = [];
    class ISODate extends NativeDate {
      constructor(value: string | number) {
        inputs.push(value);
        super(value);
      }
    }
    globalThis.Date = ISODate as DateConstructor;
    try {
      expect(timestampValue('2024-01-06 21:11:34 UTC')).toBe('2024-01-06T21:11:34.000Z');
      expect(inputs).toEqual(['2024-01-06T21:11:34Z']);
    } finally {
      globalThis.Date = NativeDate;
    }
  });
});
describe('Chain explorer CSV', () => {
  it('reads "Timestamp (UTC)" columns without a UTC suffix as UTC', () => {
    const parsed = parseCsv('Transaction ID,Timestamp (UTC),Blockchain,Asset,Transaction Type,Amount,Value (EUR)\nX,2024-01-03 19:46:01,Ethereum,ETH,Receive,1.28,4362.67\n');
    const rows = preview(parsed.rows, parsed.mapping, 'Wallet', 'unknown', parsed.headerRow);
    expect(rows[0]?.error).toBe('');
    expect(rows[0]?.transaction?.timestamp).toBe('2024-01-03T19:46:01.000Z');
    expect(rows[0]?.transaction?.network).toBe('Ethereum');
  });
});
describe('Hash column preference', () => {
  it('prefers Transaction Hash over Transaction ID', () => {
    expect(parseCsv('Transaction ID,Timestamp,Transaction Hash\nA,2024-01-01,abc\n').mapping.hash).toBe(2);
  });
});
