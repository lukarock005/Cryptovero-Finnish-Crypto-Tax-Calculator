import { createFileRoute } from '@tanstack/react-router';
import { Transactions } from '@/components/tax/transactions';
import { pageHead } from '@/lib/tax/head';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-adapter';
export const Route=createFileRoute('/tapahtumat')({validateSearch:zodValidator(z.object({filter:z.string().optional()})),head:()=>pageHead('Tapahtumat','Tarkista kryptotapahtumien hinnat, luokitukset ja FIFO-laskelmat.'),component:Page});
function Page(){const {filter}=Route.useSearch();return <Transactions key={filter} initialFilter={filter??'all'}/>;}
