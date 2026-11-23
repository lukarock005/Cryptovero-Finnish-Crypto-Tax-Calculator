import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/components/tax/settings';
import { pageHead } from '@/lib/tax/head';
export const Route=createFileRoute('/asetukset')({head:()=>pageHead('Asetukset','Henkilökohtainen kirjautuminen ja yksityisten kryptotapahtumien hallinta.'),component:Settings});
