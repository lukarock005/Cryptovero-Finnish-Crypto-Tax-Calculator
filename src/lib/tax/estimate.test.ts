import { describe, it, expect } from 'vitest';
import { estimateCapitalTax } from './estimate';
describe('estimateCapitalTax',()=>{
  it('30 % under 30 000 €',()=>expect(estimateCapitalTax({gains:38219.59,losses:21118.45,capital:278.62}).tax).toBe(5213.93));
  it('34 % above 30 000 €',()=>expect(estimateCapitalTax({gains:40000,losses:0,capital:0}).tax).toBe(12400));
  it('net loss means zero tax',()=>expect(estimateCapitalTax({gains:100,losses:500,capital:0}).tax).toBe(0));
});
