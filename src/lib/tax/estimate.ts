import Decimal from 'decimal.js';
/** Estimated Finnish capital income tax on crypto: 30 % up to 30 000 €, 34 % above. Losses offset capital income.
 * Small-disposal rule: if total proceeds ≤ 1 000 € gains are tax-free; losses are not deductible if both proceeds and costs ≤ 1 000 €.
 * Mining (earned income) is excluded because its rate depends on the person's total income. */
export function estimateCapitalTax(s:{gains:number;losses:number;capital:number;proceeds?:number;cost?:number;expenses?:number}){
  const proceeds=s.proceeds??Infinity, cost=(s.cost??Infinity)+(s.expenses??0);
  const exempt=proceeds<=1000;
  const gains=exempt?0:s.gains, losses=(proceeds<=1000&&cost<=1000)?0:s.losses;
  const base=Decimal.max(0,new Decimal(gains).minus(losses).plus(s.capital));
  const low=Decimal.min(base,30000), high=Decimal.max(0,base.minus(30000));
  return {exempt,base:base.toDecimalPlaces(2).toNumber(),tax:low.times(0.3).plus(high.times(0.34)).toDecimalPlaces(2).toNumber()};
}
