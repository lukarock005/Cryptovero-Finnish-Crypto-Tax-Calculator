import { createFileRoute } from '@tanstack/react-router';
import { TaxAssistant } from '@/components/tax/assistant';
import { pageHead } from '@/lib/tax/head';
export const Route = createFileRoute('/kysy')({ head: () => pageHead('Kysy verotiedoista', 'Kysy tekoälyltä omista kryptoverotapahtumistasi sovelluksen laskemien lukujen pohjalta.'), component: TaxAssistant });
