import { createFileRoute } from '@tanstack/react-router';
import { Landing } from '@/components/tax/landing';
import { pageHead } from '@/lib/tax/head';
export const Route = createFileRoute('/')({head:()=>pageHead('Kryptojen veroilmoitus ilman päänsärkyä','Suomalainen kryptoverotyökalu: CSV-tuonti, FIFO-laskenta, seed-sijoitukset ja veroraportti OmaVeroa varten.'),component:Landing});
