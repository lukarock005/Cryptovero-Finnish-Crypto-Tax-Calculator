import { describe, it, expect } from 'vitest';
import { estimateCapitalTax } from './estimate';
describe('estimateCapitalTax',()=>{
  it('30 % under 30 000 €',()=>expect(estimateCapitalTax({gains:38219.59,losses:21118.45,capital:278.62}).tax).toBe(5213.93));
  it('34 % above 30 000 €',()=>expect(estimateCapitalTax({gains:40000,losses:0,capital:0}).tax).toBe(12400));
  it('net loss means zero tax',()=>expect(estimateCapitalTax({gains:100,losses:500,capital:0}).tax).toBe(0));
});
describe('small disposal rule',()=>{
  it('proceeds ≤ 1000 € makes gains tax-free',()=>expect(estimateCapitalTax({gains:400,losses:0,capital:0,proceeds:900,cost:500}).tax).toBe(0));
  it('losses not deductible when proceeds and costs ≤ 1000 €',()=>expect(estimateCapitalTax({gains:0,losses:300,capital:1000,proceeds:500,cost:800}).tax).toBe(300));
  it('staking still taxed when proceeds small',()=>expect(estimateCapitalTax({gains:100,losses:0,capital:200,proceeds:800,cost:700}).tax).toBe(60));
});
