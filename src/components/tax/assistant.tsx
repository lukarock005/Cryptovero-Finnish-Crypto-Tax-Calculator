import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/tax/language';
import { askTaxAssistant } from '@/lib/tax/assistant.functions';
import { assistantContext } from '@/lib/tax/assistant-context';
import { useWorkspace } from './workspace';
import { PageHeading } from './shell';

const examples = { fi: ['Paljonko minulla on nettovoittoa tänä vuonna?', 'Mitkä tapahtumat vaativat vielä tarkistusta ja miksi?', 'Mikä myynti tuotti suurimman tappion?'], en: ['What is my net gain this year?', 'Which transactions still need review and why?', 'Which sale produced the biggest loss?'] };
type Turn = { q: string; a: string; error: boolean };
export function TaxAssistant() {
  const { t, language } = useLanguage(); const w = useWorkspace(); const ask = useServerFn(askTaxAssistant);
  const [question, setQuestion] = useState(''); const [turns, setTurns] = useState<Turn[]>([]); const [busy, setBusy] = useState(false);
  async function submit(q: string) { const text = q.trim(); if (!text || busy) return; setBusy(true); setQuestion('');
    try { const r = await ask({ data: { question: text, context: assistantContext(w.transactions, w.year), language } }); setTurns(x => [...x, { q: text, a: r.error || r.answer, error: Boolean(r.error) }]); }
    catch { setTurns(x => [...x, { q: text, a: t('Vastausta ei saatu. Yritä myöhemmin uudelleen.'), error: true }]); }
    finally { setBusy(false); } }
  return <><PageHeading title={t('Kysy verotiedoista')} description={`${t('Kysy omista verotapahtumistasi')} · ${w.year}`} />
    <p className="field-help">{t('Vastaukset tuottaa tekoäly sovelluksen laskemista luvuista. Kysymys ja verovuoden tapahtumayhteenveto lähetetään tekoälypalveluun vastausta varten, eikä niitä tallenneta sovellukseen. Tarkista tärkeät luvut Veroraportti-sivulta.')}</p>
    <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
      {turns.map((x, i) => <div key={i} className="export-item" style={{ display: 'grid', gap: 8 }}><strong>{x.q}</strong><p className={x.error ? 'text-destructive' : ''} style={{ whiteSpace: 'pre-wrap' }}>{x.a}</p></div>)}
      {busy && <p role="status" className="field-help">{t('Mietitään…')}</p>}
      {!turns.length && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><span className="field-help">{t('Esimerkkejä')}:</span>{examples[language].map(e => <Button key={e} variant="outline" size="sm" disabled={busy} onClick={() => submit(e)}>{e}</Button>)}</div>}
      <form style={{ display: 'flex', gap: 8 }} onSubmit={e => { e.preventDefault(); void submit(question); }}>
        <input aria-label={t('Kysymys')} maxLength={1000} className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground" value={question} onChange={e => setQuestion(e.target.value)} />
        <Button type="submit" disabled={busy || !question.trim()}><Send />{t('Kysy')}</Button>
      </form>
    </div></>;
}
