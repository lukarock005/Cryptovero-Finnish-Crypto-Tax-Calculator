import { createFileRoute, redirect } from '@tanstack/react-router';
import { pageHead } from '@/lib/tax/head';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Paikallinen työtila','CryptoTax FI toimii omalla laitteellasi ilman salasanaa tai kirjautumista.'),beforeLoad:()=>{throw redirect({to:'/asetukset',replace:true});}});
