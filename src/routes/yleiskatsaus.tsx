import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/tax/dashboard';
import { pageHead } from '@/lib/tax/head';
export const Route = createFileRoute('/yleiskatsaus')({head:()=>pageHead('Yleiskatsaus','Kryptovarojen suomalainen veroyhteenveto ja tapahtumien tarkistukset.'),component:Dashboard});
