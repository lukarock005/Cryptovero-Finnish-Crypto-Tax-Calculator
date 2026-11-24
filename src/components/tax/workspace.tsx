import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { type Transaction } from '@/lib/tax/engine';
import { changedWorkspace, emptyWorkspace, readLocalWorkspace, writeLocalWorkspace, type ImportFile, type LocalWorkspace } from '@/lib/tax/local-workspace';
export type { ImportFile } from '@/lib/tax/local-workspace';
type Workspace={transactions:Transaction[];files:ImportFile[];seeds:LocalWorkspace['seeds'];year:number;setYear:(y:number)=>void;demo:boolean;setDemo:(b:boolean)=>void;save:(t:Transaction[],f?:ImportFile[])=>Promise<void>;saveSeeds:(s:LocalWorkspace['seeds'],t?:Transaction[])=>Promise<void>;restore:(data:LocalWorkspace)=>Promise<void>;backup:()=>LocalWorkspace;busy:boolean;ready:boolean;storageError:boolean};
const Context=createContext<Workspace|null>(null);
export function WorkspaceProvider({children}:{children:ReactNode}) {
 const [personal,setPersonal]=useState<LocalWorkspace>(emptyWorkspace);
 const [demoData,setDemoData]=useState<LocalWorkspace|null>(null);
 const [year,setYear]=useState(2026);
 const [ready,setReady]=useState(false);const [busy,setBusy]=useState(false);const [storageError,setStorageError]=useState(false);
 const saving=useRef(false);
 useEffect(()=>{let alive=true;readLocalWorkspace().then(data=>{if(alive){setPersonal(data);setReady(true);}}).catch(()=>{if(alive)setStorageError(true);});return()=>{alive=false;};},[]);
 const current=demoData??personal;
 useEffect(()=>{const years=current.transactions.map(t=>new Date(t.timestamp).getUTCFullYear()).filter(Number.isFinite);if(years.length&&!years.includes(year))setYear(Math.max(...years));},[current.transactions]);
 function setDemo(enabled:boolean){if(saving.current)return;setDemoData(enabled?(demoData??emptyWorkspace()):null);}
 async function save(transactions:Transaction[],files=current.files){
  if(!ready||saving.current)throw new Error('Laitteen tallennus ei ole vielä valmis. Yritä uudelleen.');
  saving.current=true;setBusy(true);
  try{const next=changedWorkspace(current,transactions,files,new Date().toISOString());if(demoData)setDemoData(next);else{await writeLocalWorkspace(next);setPersonal(next);}}finally{saving.current=false;setBusy(false);}
 }
 async function saveSeeds(seeds:LocalWorkspace['seeds'],transactions=current.transactions){
  if(!ready||saving.current)throw new Error('Laitteen tallennus ei ole vielä valmis. Yritä uudelleen.');
  saving.current=true;setBusy(true);
  try{const next=changedWorkspace(current,transactions,current.files,new Date().toISOString(),seeds);if(demoData)setDemoData(next);else{await writeLocalWorkspace(next);setPersonal(next);}}finally{saving.current=false;setBusy(false);}
 }
 async function restore(data:LocalWorkspace){
  if(!ready||saving.current)throw new Error('Laitteen tallennus ei ole vielä valmis. Yritä uudelleen.');
  saving.current=true;setBusy(true);
  try{await writeLocalWorkspace(data);setPersonal(data);setDemoData(null);}finally{saving.current=false;setBusy(false);}
 }
 return <Context.Provider value={{transactions:current.transactions,files:current.files,seeds:current.seeds,year,setYear,demo:demoData!==null,setDemo,save,saveSeeds,restore,backup:()=>current,busy,ready,storageError}}>{children}</Context.Provider>;
}
export function useWorkspace(){const c=useContext(Context);if(!c)throw new Error('Työtila puuttuu');return c;}
