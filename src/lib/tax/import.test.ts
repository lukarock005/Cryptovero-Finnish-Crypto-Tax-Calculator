import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCsv, preview, timestampValue } from './import';

describe('Uploaded Coinbase demo CSV', () => {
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