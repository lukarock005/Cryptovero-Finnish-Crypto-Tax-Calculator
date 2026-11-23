import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { changedWorkspace, emptyWorkspace, parseWorkspaceBackup, readLocalWorkspace, writeLocalWorkspace } from './local-workspace';
import { parseCsv, preview } from './import';

function sample() {
  const csv=parseCsv('timestamp,type,received asset,received amount,eur\n2026-01-06 21:11:34 UTC,buy,ETH,0.5,100');
  const transactions=preview(csv.rows,csv.mapping,'Coinbase','unknown').flatMap(row=>row.transaction?[row.transaction]:[]);
  return {...emptyWorkspace(),transactions};
}
describe('Personal device workspace without an account',()=>{
  beforeEach(async()=>{await writeLocalWorkspace(emptyWorkspace());});
  it('persists transactions without any user or session and reads them back',async()=>{
    const data=sample();
    await writeLocalWorkspace(data);
    expect((await readLocalWorkspace()).transactions).toEqual(data.transactions);
    expect((await readLocalWorkspace()).transactions[0]?.receivedAmount).toBe('0.5');
  });
  it('keeps saved personal data unchanged while a separate demo is modified',async()=>{
    const personal=sample();
    await writeLocalWorkspace(personal);
    const demo=changedWorkspace(emptyWorkspace(),personal.transactions,[],'2026-11-23T00:00:00Z');
    demo.transactions=[];
    expect((await readLocalWorkspace()).transactions).toEqual(personal.transactions);
  });
  it('backs up and restores original CSV files and corrections',async()=>{
    const data=sample();
    const corrected=data.transactions.map(t=>({...t,eur:'125'}));
    const next=changedWorkspace(data,corrected,[{id:'file',name:'original.csv',path:'',date:'2026-11-23T00:00:00Z',platform:'Coinbase',count:1,sourceText:'original CSV'}],'2026-11-23T00:00:00Z');
    const restored=parseWorkspaceBackup(JSON.stringify(next));
    await writeLocalWorkspace(restored);
    expect((await readLocalWorkspace()).files[0]?.sourceText).toBe('original CSV');
    expect(restored.audit[0]?.before.eur).toBe('100');
    expect(restored.audit[0]?.after.eur).toBe('125');
  });
  it('rejects broken backups without overwriting the saved workspace',async()=>{
    const data=sample();await writeLocalWorkspace(data);
    expect(()=>parseWorkspaceBackup('{"version":1,"transactions":[{"timestamp":"invalid"}]}')).toThrow();
    expect((await readLocalWorkspace()).transactions).toEqual(data.transactions);
  });
});