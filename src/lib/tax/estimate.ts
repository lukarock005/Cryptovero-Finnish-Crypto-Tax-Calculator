import Decimal from 'decimal.js';
/** Estimated Finnish capital income tax on crypto: 30 % up to 30 000 €, 34 % above. Losses offset gains. Mining (earned income) is excluded because its rate depends on the person's total income. */
export function estimateCapitalTax(s:{gains:number;losses:number;capital:number}){
  const base=Decimal.max(0,new Decimal(s.gains).minus(s.losses).plus(s.capital));
  const low=Decimal.min(base,30000), high=Decimal.max(0,base.minus(30000));
  return {base:base.toDecimalPlaces(2).toNumber(),tax:low.times(0.3).plus(high.times(0.34)).toDecimalPlaces(2).toNumber()};
}
