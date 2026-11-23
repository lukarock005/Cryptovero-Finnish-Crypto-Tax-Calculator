import {useLanguage} from '@/components/tax/language';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/tax/head';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Salasanan palautus','Aseta uusi salasana henkilökohtaiseen CryptoTax FI -työtilaasi.'),component:Reset});
function Reset(){const {t,localize}=useLanguage();const [recovery,setRecovery]=useState(false);const [password,setPassword]=useState('');const [message,setMessage]=useState('');useEffect(()=>{setRecovery(window.location.hash.includes('type=recovery'));const {data}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setRecovery(true);});return ()=>data.subscription.unsubscribe();},[]);return <div className="auth-form"><h1>{t("Salasanan palautus")}</h1>{localize(recovery?<form onSubmit={async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password});setMessage(error?'Salasanan vaihto epäonnistui. Pyydä uusi palautuslinkki.':'Salasana vaihdettu.');}}><label>{t("Uusi salasana")}<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label><Button type="submit">{t("Tallenna salasana")}</Button></form>:<p>{t("Avaa sähköpostiisi lähetetty salasanan palautuslinkki.")}</p>)}<p role="status">{localize(message)}</p></div>;}
