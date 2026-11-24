import { createFileRoute, redirect } from '@tanstack/react-router';
import { pageHead } from '@/lib/tax/head';
export const Route = createFileRoute('/')({
  head: () => pageHead('Oma kryptoverotyötila', 'Avaa henkilökohtainen CryptoVero-työtila kryptotapahtumien tarkistamiseen ja verolaskentaan.'),
  beforeLoad: () => { throw redirect({ to: '/yleiskatsaus', replace: true }); },
});
