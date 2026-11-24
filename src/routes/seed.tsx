import { createFileRoute } from '@tanstack/react-router';
import { SeedInvestments } from '@/components/tax/seed';
import { pageHead } from '@/lib/tax/head';
export const Route = createFileRoute('/seed')({
  head: () => pageHead('Seed-sijoitukset', 'Kirjaa seed-kierrosten sijoitukset ja tokenien vapautumiset verolaskelmaan.'),
  component: SeedInvestments,
});
