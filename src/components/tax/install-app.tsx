import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useLanguage } from './language';

type InstallPrompt=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>};
export function InstallApp(){
 const {t}=useLanguage();const [prompt,setPrompt]=useState<InstallPrompt|null>(null);const [open,setOpen]=useState(false);const [installed,setInstalled]=useState(false);
 useEffect(()=>{
  setInstalled(window.matchMedia('(display-mode: standalone)').matches);
  const available=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPrompt);};
  const completed=()=>{setInstalled(true);setPrompt(null);};
  window.addEventListener('beforeinstallprompt',available);window.addEventListener('appinstalled',completed);
  return()=>{window.removeEventListener('beforeinstallprompt',available);window.removeEventListener('appinstalled',completed);};
 },[]);
 async function install(){if(!prompt){setOpen(true);return;}await prompt.prompt();await prompt.userChoice;setPrompt(null);}
 return <><Button variant="outline" disabled={installed} onClick={install}><Download/>{t(installed?'Äppi asennettu':'Asenna äppi')}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{t('Asenna CryptoTax FI')}</DialogTitle><DialogDescription>{t('Avaa julkaistu äppi selaimessa. Esikatselun sisällä asennus ei ole käytettävissä.')}</DialogDescription><div className="space-y-4 text-sm"><p>{t('iPhone / iPad: Safari → Jaa → Lisää Koti-valikkoon.')}</p><p>{t('Android: Chrome → valikko → Asenna sovellus tai Lisää aloitusnäyttöön.')}</p><p>{t('Tietokone: Chromen tai Edgen osoiterivin asennuskuvake.')}</p></div></DialogContent></Dialog></>;
}