import Decimal from 'decimal.js';

export const categories = { buy: 'Osto', sell: 'Myynti', swap: 'Vaihto', transfer: 'Oma siirto', staking: 'Steikkaustuotto', lending: 'Lainaustuotto', mining: 'Louhintatuotto', airdrop: 'Airdrop', deposit: 'Talletus', withdrawal: 'Nosto', fee: 'Kulu', nft: 'NFT', unknown: 'Tuntematon' } as const;
export type Category = keyof typeof categories;
export type Transaction = {
 id: string; timestamp: string; type: Category; sentAsset: string; sentAmount: string; receivedAsset: string; receivedAmount: string; fee: string; feeCurrency: string; eur: string; platform: string; network: string; hash: string; wallet: string; contract: string; sentContract: string; jurisdiction: 'fi' | 'foreign' | 'unknown'; priceSource: string; priceTimestamp: string; suspicious: boolean; excluded: boolean; reviewed: boolean; comment: string; warnings: string[];
};
export type Batch = { id: string; timestamp: string; quantity: string; cost: string };
export type Result = { transaction: Transaction; proceeds: number; cost: number; expense: number; gain: number | null; capitalIncome: number; earnedIncome: number; batches: Batch[]; warnings: string[] };
export const taxRules = { 2026: { version: 'FI-2026.1', fifo: true, domesticReporting: true, presumedShort: 0.2, presumedLong: 0.4 } };
export const amount = (s: string) => { try { return new Decimal(s || '0'); } catch { return new Decimal(0); } };
export const assetKey = (t: Transaction, incoming: boolean) => {
 const symbol = incoming ? t.receivedAsset : t.sentAsset;
 const contract = incoming ? t.contract : t.sentContract;
 return contract ? `${t.network.toLowerCase()}:${contract.toLowerCase()}` : symbol.toUpperCase();
};
export function fingerprint(t: Transaction) { return [t.hash.toLowerCase(), t.timestamp, t.type === 'transfer' ? (t.sentAsset ? 'withdrawal' : 'deposit') : t.type, assetKey(t,false), t.sentAmount, assetKey(t,true), t.receivedAmount, t.wallet.toLowerCase(), t.hash ? '' : t.platform].join('|'); }
export function deduplicate(existing: Transaction[], incoming: Transaction[]) {
 const keys = new Set(existing.map(fingerprint)); let duplicates = 0;
 const rows = incoming.filter(t => { const key = fingerprint(t); if(keys.has(key)) {duplicates++; return false;} keys.add(key); return true; });
 return { rows, duplicates };
}
export function matchTransfers(rows: Transaction[]) {
 const matched = new Set<string>();
 return rows.map(t => {
 if(t.type !== 'withdrawal' || matched.has(t.id)) return t;
 const partner = rows.find(p => p.type === 'deposit' && !matched.has(p.id) && p.platform !== t.platform && assetKey(t,false) === assetKey(p,true) && Math.abs(Date.parse(t.timestamp)-Date.parse(p.timestamp)) <= 3600000 && amount(t.sentAmount).minus(amount(p.receivedAmount)).abs().lte(amount(t.fee).plus('0.00000001')) && Boolean(t.hash && t.hash === p.hash));
 if(partner) {matched.add(partner.id); matched.add(t.id); return {...t, type:'transfer' as const, warnings:t.warnings.filter(w=>w !== 'Vahvista siirron omistajuus')};} return t;
 }).map(t => matched.has(t.id) ? {...t,type:'transfer' as const,warnings:t.warnings.filter(w=>w !== 'Vahvista siirron omistajuus')} : t);
}
export function calculate(rows: Transaction[], year: number): Result[] {
 const inventory = new Map<string, {id:string; timestamp:string; qty:Decimal; unit:Decimal|null}[]>();
 const results: Result[] = [];
 for(const t of [...rows].sort((a,b)=>a.timestamp.localeCompare(b.timestamp)||a.id.localeCompare(b.id))) {
 if(new Date(t.timestamp).getUTCFullYear()>year) continue;
 const r:Result = {transaction:t, proceeds:0,cost:0,expense:0,gain:null,capitalIncome:0,earnedIncome:0,batches:[],warnings:[...t.warnings]};
 if(t.excluded) {results.push(r); continue;}
 if(year!==2026) r.warnings.push('Valitun vuoden verosäännöt vaativat erillisen tarkistuksen');
 const value = t.eur === '' ? null : amount(t.eur);
 const outgoing = ['sell','swap'].includes(t.type);
 const incoming = ['buy','swap','staking','lending','mining','airdrop','deposit'].includes(t.type);
 if(t.suspicious && !t.reviewed) r.warnings.push('Epäilyttävä token: tarkista sopimus ja hinnan luotettavuus');
 if(['unknown','nft','airdrop','fee'].includes(t.type) && !t.reviewed) r.warnings.push('Verokohtelu vaatii luokittelun');
 if(['deposit','withdrawal'].includes(t.type) && !t.reviewed) r.warnings.push('Vahvista siirron omistajuus');
 if((outgoing || incoming) && value === null) r.warnings.push('Puuttuva hintatieto');
 const euroFee = t.feeCurrency === 'EUR' ? amount(t.fee) : new Decimal(0);
 if(amount(t.fee).gt(0) && t.feeCurrency !== 'EUR') r.warnings.push('Kryptomääräisen kulun verokohtelu tarkistettava');
 if(outgoing) {
 let remaining = amount(t.sentAmount); const batches=inventory.get(assetKey(t,false)) || []; let cost=new Decimal(0); let known=true;
 for(const b of batches) { if(remaining.lte(0)) break; const used=Decimal.min(b.qty,remaining); if(used.lte(0)) continue; if(b.unit === null) known=false; const portion=b.unit?.mul(used) ?? new Decimal(0); cost=cost.plus(portion); r.batches.push({id:b.id,timestamp:b.timestamp,quantity:used.toString(),cost:b.unit === null ? '' : portion.toString()}); b.qty=b.qty.minus(used); remaining=remaining.minus(used); }
 if(remaining.gt('0.000000000001')) {known=false; r.warnings.push('Puuttuva hankintahistoria');}
 if(!known && !r.warnings.includes('Puuttuva hankintahistoria')) r.warnings.push('Puuttuva hankintahinta');
 r.cost=cost.toNumber(); r.proceeds=value?.toNumber() ?? 0; r.expense=euroFee.toNumber();
 if(known && value !== null && !(t.suspicious && !t.reviewed)) {
 // Compare actual cost plus selling expenses against statutory presumed cost per acquisition lot.
 let deductible=new Decimal(0);
 for(const b of r.batches) { const share=amount(b.quantity).div(t.sentAmount); const acquired=new Date(b.timestamp); const disposed=new Date(t.timestamp); const tenYears=new Date(acquired); tenYears.setUTCFullYear(acquired.getUTCFullYear()+10); const rate=disposed>=tenYears ? 0.4 : 0.2; deductible=deductible.plus(Decimal.max(amount(b.cost).plus(euroFee.mul(share)),value.mul(share).mul(rate))); }
 r.gain=value.minus(deductible).toDecimalPlaces(2).toNumber();
 }
 if(t.jurisdiction==='unknown' && year>=2026) r.warnings.push('Palveluntarjoajan kotimaa puuttuu');
 }
 if(incoming && amount(t.receivedAmount).gt(0)) {
 const qty=amount(t.receivedAmount); const list=inventory.get(assetKey(t,true)) || [];
 const trustworthy=!(t.suspicious && !t.reviewed);
 const cost= t.type==='deposit' || !trustworthy ? null : value === null ? null : value.plus(t.type==='buy' ? euroFee : 0);
 list.push({id:t.id,timestamp:t.timestamp,qty,unit:cost?.div(qty) ?? null}); inventory.set(assetKey(t,true),list);
 if(value!==null && trustworthy) {if(['staking','lending','airdrop'].includes(t.type)) r.capitalIncome=value.toNumber(); if(t.type==='mining') r.earnedIncome=value.toNumber();}
 }
 r.warnings=[...new Set(r.warnings)]; results.push(r);
 }
 return results.filter(r=>new Date(r.transaction.timestamp).getUTCFullYear()===year);
}
export function summary(results:Result[]) { return results.reduce((a,r)=> ({...a, gains:a.gains+Math.max(0,r.gain??0),losses:a.losses+Math.abs(Math.min(0,r.gain??0)),capital:a.capital+r.capitalIncome,earned:a.earned+r.earnedIncome,proceeds:a.proceeds+r.proceeds,cost:a.cost+r.cost,expenses:a.expenses+r.expense,review:a.review+(r.warnings.length && !r.transaction.excluded ? 1 : 0),missing:a.missing+(r.warnings.some(w=>w.startsWith('Puuttuva'))&&!r.transaction.excluded ? 1:0),suspicious:a.suspicious+(r.transaction.suspicious&&!r.transaction.excluded ? 1:0)}),{gains:0,losses:0,capital:0,earned:0,proceeds:0,cost:0,expenses:0,review:0,missing:0,suspicious:0}); }
