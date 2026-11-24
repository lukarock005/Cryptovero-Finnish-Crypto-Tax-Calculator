import { createStore, get, set } from 'idb-keyval';
import { z } from 'zod';

const transactionSchema = z.object({
  id:z.string(), timestamp:z.string().datetime(), type:z.enum(['buy','sell','swap','transfer','staking','lending','mining','airdrop','deposit','withdrawal','fee','nft','unknown']),
  sentAsset:z.string(), sentAmount:z.string(), receivedAsset:z.string(), receivedAmount:z.string(), fee:z.string(), feeCurrency:z.string(), eur:z.string(),
  platform:z.string(), network:z.string(), hash:z.string(), wallet:z.string(), contract:z.string(), sentContract:z.string(), jurisdiction:z.enum(['fi','foreign','unknown']),
  priceSource:z.string(), priceTimestamp:z.string(), suspicious:z.boolean(), excluded:z.boolean(), reviewed:z.boolean(), comment:z.string().max(5000), warnings:z.array(z.string()),
});
const importFileSchema = z.object({id:z.string(),name:z.string(),path:z.string(),count:z.number().int().nonnegative(),date:z.string().datetime(),platform:z.string(),sourceText:z.string().optional()});
const seedSchema = z.object({
  id:z.string(),project:z.string(),token:z.string(),network:z.string(),contract:z.string(),
  payDate:z.string(),payEur:z.string(),payCurrency:z.enum(['USDC','USDT']),payCryptoAmount:z.string(),
  agreedTokens:z.string(),launchDate:z.string(),model:z.enum(['locked','tranches']),
  initialUnlockPct:z.string(),unlockMonths:z.number().int().nonnegative(),
  received:z.array(z.object({id:z.string(),date:z.string(),amount:z.string()})),
  notes:z.string().max(5000),exportedPayment:z.boolean(),exportedUnlockIds:z.array(z.string()),
});
export const localWorkspaceSchema = z.object({
  version:z.literal(1), transactions:z.array(transactionSchema).max(20000), files:z.array(importFileSchema),
  audit:z.array(z.object({transactionId:z.string(),before:transactionSchema,after:transactionSchema,date:z.string().datetime()})),
  seeds:z.array(seedSchema).default([]),
});
export type LocalWorkspace = z.infer<typeof localWorkspaceSchema>;
export type ImportFile = z.infer<typeof importFileSchema>;
export type StoredSeedInvestment = z.infer<typeof seedSchema>;
export const emptyWorkspace = ():LocalWorkspace => ({version:1,transactions:[],files:[],audit:[],seeds:[]});
const workspaceStore = createStore('cryptotax-fi-personal', 'workspace');
const key = 'personal-v1';

export async function readLocalWorkspace():Promise<LocalWorkspace> {
  const data = await get<unknown>(key, workspaceStore);
  return data === undefined ? emptyWorkspace() : localWorkspaceSchema.parse(data);
}
export async function writeLocalWorkspace(data:LocalWorkspace):Promise<void> {
  await set(key, localWorkspaceSchema.parse(data), workspaceStore);
}
export function changedWorkspace(previous:LocalWorkspace,transactions:LocalWorkspace['transactions'],files:ImportFile[],date:string,seeds:LocalWorkspace['seeds']=previous.seeds):LocalWorkspace {
  const beforeById = new Map(previous.transactions.map(t=>[t.id,t]));
  const changes = transactions.flatMap(after=>{
    const before=beforeById.get(after.id);
    return before&&JSON.stringify(before)!==JSON.stringify(after)?[{transactionId:after.id,before,after,date}]:[];
  });
  return localWorkspaceSchema.parse({version:1,transactions,files,audit:[...previous.audit,...changes],seeds});
}
export function parseWorkspaceBackup(text:string):LocalWorkspace {
  return localWorkspaceSchema.parse(JSON.parse(text));
}