import Papa from 'papaparse';
import { categories, type Category, type Transaction } from './engine';
export const fields = {timestamp:'Päivämäärä ja aika',type:'Tapahtumatyyppi',sentAsset:'Lähetetty valuutta',sentAmount:'Lähetetty määrä',receivedAsset:'Vastaanotettu valuutta',receivedAmount:'Vastaanotettu määrä',fee:'Kulu',feeCurrency:'Kulun valuutta',eur:'Euroarvo',platform:'Palvelu / lompakko',network:'Verkko',hash:'Tapahtumatunniste',wallet:'Lompakon osoite',contract:'Vastaanotetun tokenin sopimus',sentContract:'Lähetetyn tokenin sopimus'};
export type Field=keyof typeof fields;
export type Mapping=Partial<Record<Field,number>>;
export function decodeCsv(bytes:ArrayBuffer){return new TextDecoder('utf-8',{ignoreBOM:true}).decode(bytes);}
const aliases: Record<Field,string[]> = {timestamp:['timestamp','date','datetime','time','utc time','päivämäärä','block_timestamp','timestamp (utc)','date (utc)','time (utc)','date(utc)'],type:['type','transaction type','transaction_type','operation','tapahtumatyyppi'],sentAsset:['sent asset','sentasset','sell currency','out currency','base currency'],sentAmount:['sent amount','sentamount','sell amount','out amount'],receivedAsset:['received asset','receivedasset','buy currency','in currency','asset','currency','coin'],receivedAmount:['received amount','receivedamount','buy amount','in amount','quantity transacted','amount','change'],fee:['fee','fees','network fee','gas fee','transaction fee','fees and/or spread'],feeCurrency:['fee currency','feecurrency','fee asset'],eur:['eur','eur value','eurvalue','total (inclusive of fees and/or spread)','subtotal','value eur','value (eur)','euroarvo'],platform:['platform','exchange','wallet name','source'],network:['network','chain','blockchain'],hash:['hash','txhash','txid','transaction hash','transaction id','id'],wallet:['wallet','wallet address','address'],contract:['contract','token contract','token_address','contract address'],sentContract:['sent contract','sentcontract']};
export function parseCsv(text:string) {
 const parsed=Papa.parse<string[]>(text.replace(/^\uFEFF/,''),{skipEmptyLines:'greedy',dynamicTyping:false});
 const error=parsed.errors.find(e=>e.code!=='UndetectableDelimiter'); if(error) throw new Error(`CSV-virhe: ${error.message}`);
 const headerIndex=parsed.data.findIndex(r=>r.some(c=>[...aliases.timestamp,'transaction type'].includes(c.trim().toLowerCase())));
 const index=Math.max(0,headerIndex); const header=parsed.data[index]; if(!header?.length) throw new Error('Tiedosto on tyhjä.');
 const mapping:Mapping={}; for(const key of Object.keys(fields) as Field[]) { const names=header.map(h=>h.trim().toLowerCase()); const found=aliases[key].map(a=>names.indexOf(a)).find(i=>i>=0); if(found!==undefined) mapping[key]=found; }
 return {header,rows:parsed.data.slice(index+1),mapping,headerRow:index+1};
}
export function numberValue(s:string) { let v=s.trim().replace(/[€\s]/g,''); if(v.includes(',')&&v.includes('.')) v=v.lastIndexOf(',')>v.lastIndexOf('.') ? v.replace(/\./g,'').replace(',','.') : v.replace(/,/g,''); else if(v.includes(',')) v=v.replace(',','.'); if(v==='' ) return ''; if(!Number.isFinite(Number(v))) throw new Error(`Virheellinen numero: ${s}`); return v; }
export function timestampValue(s:string) { const v=s.trim(); const fi=v.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})(.*)$/); const utc=v.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2}(?:\.\d+)?)(?:\s*UTC)?$/i); const normalized=utc ? `${utc[1]}T${utc[2]}Z` : fi ? `${fi[3]}-${fi[2]?.padStart(2,'0')}-${fi[1]?.padStart(2,'0')}${fi[4] || 'T00:00:00Z'}` : /^\d{10,13}$/.test(v) ? Number(v)*(v.length===10?1000:1) : v; const d=new Date(normalized); if(isNaN(d.getTime())) throw new Error('Virheellinen päivämäärä'); return d.toISOString(); }
export function category(s:string):Category { const v=s.toLowerCase().trim(); const map:Record<string,Category>={buy:'buy',osto:'buy',sell:'sell',myynti:'sell',trade:'swap',convert:'swap',swap:'swap',vaihto:'swap',transfer:'transfer','oma siirto':'transfer',staking:'staking','staking reward':'staking','staking income':'staking',lending:'lending',mining:'mining',airdrop:'airdrop',deposit:'deposit',receive:'deposit',withdrawal:'withdrawal',send:'withdrawal',fee:'fee',nft:'nft'}; return map[v] ?? (Object.keys(categories).find(k=>categories[k as Category].toLowerCase()===v) as Category|undefined) ?? 'unknown'; }
export function preview(rows:string[][],mapping:Mapping,platform:string,jurisdiction:Transaction['jurisdiction'],headerRow=1) {
 return rows.map((cells,i)=> { const get=(key:Field)=> {const index=mapping[key]; return index===undefined ? '' : cells[index]?.trim() ?? '';};
 try {
 const type=category(get('type')); let sentAsset=get('sentAsset').toUpperCase(); let sentAmount=numberValue(get('sentAmount')); let receivedAsset=get('receivedAsset').toUpperCase(); let receivedAmount=numberValue(get('receivedAmount'));
 // Coinbase and signed-amount wallet exports have one asset/quantity pair.
 if(['sell','withdrawal'].includes(type)&&!sentAsset&&receivedAsset) {sentAsset=receivedAsset; sentAmount=String(Math.abs(Number(receivedAmount))); receivedAsset='';receivedAmount='';}
 if(Number(receivedAmount)<0) {sentAsset=receivedAsset;sentAmount=String(Math.abs(Number(receivedAmount)));receivedAsset='';receivedAmount='';}
 if(!sentAsset&&!receivedAsset) throw new Error('Valuutta puuttuu');
 if((sentAsset&&!(Number(sentAmount)>0))||(receivedAsset&&!(Number(receivedAmount)>0))) throw new Error('Määrän pitää olla positiivinen');
 const eur=numberValue(get('eur')); if(Number(eur)<0) throw new Error('Euroarvo ei voi olla negatiivinen');
 const fee=numberValue(get('fee')); if(Number(fee)<0) throw new Error('Kulu ei voi olla negatiivinen');
 const timestamp=timestampValue(get('timestamp')); const contract=get('contract'); const suspicious=Boolean(contract&&['deposit','airdrop'].includes(type));
 const t:Transaction={id:crypto.randomUUID(),timestamp,type,sentAsset,sentAmount,receivedAsset,receivedAmount,fee,feeCurrency:get('feeCurrency').toUpperCase(),eur,platform:get('platform')||platform,network:get('network'),hash:get('hash'),wallet:get('wallet'),contract,sentContract:get('sentContract'),jurisdiction,priceSource:eur!==''?'CSV-toteutusarvo':'',priceTimestamp:eur!==''?timestamp:'',suspicious,excluded:false,reviewed:false,comment:'',warnings:[]};
 return {record:headerRow+i+1,transaction:t,error:''};
 } catch(e) {return {record:headerRow+i+1,transaction:null,error:e instanceof Error?e.message:'Virheellinen rivi'};}
 });
}
export function toCsv(rows:object[]) { return '\uFEFF'+Papa.unparse(rows,{delimiter:';'}); }
