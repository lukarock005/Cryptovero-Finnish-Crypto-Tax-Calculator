import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

// Public reference lookups accept only public asset/time or contract/network identifiers.
// No account, transaction file, wallet balance or stored personal workspace is read here.
export const historicalPrice=createServerFn({method:'POST'}).inputValidator(z.object({asset:z.enum(['BTC','ETH','SOL']),timestamp:z.string().datetime()})).handler(async({data})=>{
 const ids={BTC:'bitcoin',ETH:'ethereum',SOL:'solana'};const target=Date.parse(data.timestamp);const day=new Date(target).toISOString().slice(0,10).split('-').reverse().join('-');
 const res=await fetch(`https://api.coingecko.com/api/v3/coins/${ids[data.asset]}/history?date=${day}&localization=false`);
 if(!res.ok)return {eur:null,source:'CoinGecko',timestamp:'',warning:'Historiallista hintaa ei saatu. Lisää todennettu toteutusarvo.'};
 const body=await res.json() as {market_data?:{current_price?:{eur?:number}}};const eur=body.market_data?.current_price?.eur;
 return {eur:typeof eur==='number'&&eur>0?eur:null,source:'CoinGecko, vuorokausihinta (ei tarkka toteutushinta)',timestamp:new Date(target).toISOString().slice(0,10)+'T00:00:00Z',warning:'Vuorokausihinta vaatii tarkistuksen ennen käyttöä.'};
});
export const tokenEvidence=createServerFn({method:'POST'}).inputValidator(z.object({contract:z.string().regex(/^[a-zA-Z0-9]{20,100}$/),network:z.enum(['Ethereum','Base','Solana'])})).handler(async({data})=>{
 const chains={Ethereum:'ethereum',Base:'base',Solana:'solana'};const res=await fetch(`https://api.dexscreener.com/token-pairs/v1/${chains[data.network]}/${data.contract}`);
 if(!res.ok)throw new Error('Markkinatietojen tarkistus epäonnistui');
 const pairs=await res.json() as {baseToken?:{address:string};liquidity?:{usd?:number};priceUsd?:string;url?:string}[];
 const verified=pairs.filter(p=>p.baseToken?.address.toLowerCase()===data.contract.toLowerCase());
 return {pairs:verified.length,liquidity:verified.reduce((s,p)=>s+(p.liquidity?.usd??0),0),source:'DexScreener',checkedAt:new Date().toISOString(),warning:verified.length?'Nykyinen likviditeetti ei todista historiallista euroarvoa tai tokenin turvallisuutta.':'Ei tunnistettua kaupankäyntiparia. Euroarvoa ei voi varmentaa.'};
});