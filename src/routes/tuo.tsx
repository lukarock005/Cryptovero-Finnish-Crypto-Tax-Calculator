import { createFileRoute } from '@tanstack/react-router';
import { Importer } from '@/components/tax/importer';
import { pageHead } from '@/lib/tax/head';
export const Route=createFileRoute('/tuo')({head:()=>pageHead('Tuo tapahtumat','Tuo kryptotapahtumien CSV-viennit, kohdista sarakkeet ja tarkista esikatselu.'),component:Importer});
