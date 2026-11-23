import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { loadWorkspace, saveWorkspace } from '@/lib/tax/workspace.functions';
import { type Transaction } from '@/lib/tax/engine';
import { toast } from 'sonner';
import type { User } from '@supabase/supabase-js';
export type ImportFile={id:string;name:string;path:string;count:number;date:string;platform:string};
type Workspace={transactions:Transaction[];files:ImportFile[];year:number;setYear:(y:number)=>void;user:User|null;demo:boolean;setDemo:(b:boolean)=>void;save:(t:Transaction[],f?:ImportFile[])=>Promise<void>;busy:boolean;ready:boolean};
const Context=createContext<Workspace|null>(null);
export function WorkspaceProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [transactions,setTransactions]=useState<Transaction[]>([]);const [files,setFiles]=useState<ImportFile[]>([]);const [year,setYear]=useState(2026);const [demo,setDemo]=useState(false);const [busy,setBusy]=useState(false);
 const queryClient=useQueryClient();
 const load=useServerFn(loadWorkspace);const store=useServerFn(saveWorkspace);
 useEffect(()=>{let alive=true;supabase.auth.getUser().then(({data})=>{if(alive){setUser(data.user);setReady(true);}});const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){setUser(session?.user??null);setTransactions([]);setFiles([]);setDemo(false);}});return ()=>{alive=false;data.subscription.unsubscribe();};},[]);
 const query=useQuery({queryKey:['workspace',user?.id],queryFn:()=>load(),enabled:Boolean(user)&&!demo,refetchOnWindowFocus:false});
 useEffect(()=>{if(query.data&&!demo){setTransactions(Array.isArray(query.data.transactions)?query.data.transactions as unknown as Transaction[]:[]);setFiles(Array.isArray(query.data.files)?query.data.files as unknown as ImportFile[]:[]);}},[query.data,demo]);
 useEffect(()=>{if(query.error)toast.error('Tietojen lataus epäonnistui. Yritä uudelleen.');},[query.error]);
 async function save(t:Transaction[],f=files) {setBusy(true);try{if(user&&!demo)await store({data:{transactions:t,files:f}});setTransactions(t);setFiles(f);if(user&&!demo)queryClient.setQueryData(['workspace',user.id],{user_id:user.id,transactions:t,files:f,updated_at:new Date().toISOString()});}finally{setBusy(false);}}
 return <Context.Provider value={{transactions,files,year,setYear,user,demo,setDemo,save,busy,ready}}>{children}</Context.Provider>;
}
export function useWorkspace(){const c=useContext(Context);if(!c)throw new Error('Työtila puuttuu');return c;}
