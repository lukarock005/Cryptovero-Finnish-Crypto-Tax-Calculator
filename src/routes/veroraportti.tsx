import { createFileRoute } from '@tanstack/react-router';
import { TaxReport } from '@/components/tax/report';
import { pageHead } from '@/lib/tax/head';
export const Route=createFileRoute('/veroraportti')({head:()=>pageHead('Veroraportti','Suomenkielinen kryptovarojen veroraportti, FIFO-erittely ja CSV-viennit.'),component:TaxReport});
