import { useState } from 'react';
import { Sprout, Plus, Trash2, ArrowUpRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading, euro } from './shell';
import { useLanguage } from './language';
import { useWorkspace } from './workspace';
import { exportableTransactions, markExported, newSeedInvestment, receivedTotal, remainingToReceive, unitCost, vestingSchedule, type SeedInvestment } from '@/lib/tax/seed';
import { toast } from 'sonner';

const toIso = (v: string) => v ? new Date(v).toISOString() : '';
const toInput = (iso: string) => iso ? iso.slice(0, 16) : '';
const fmtDate = (iso: string) => iso ? new Date(iso).toLocaleDateString('fi-FI', { timeZone: 'UTC' }) : '—';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const { t } = useLanguage();
  return <label className="comment-label"><span>{t(label)}</span>{children}</label>;
}

export function SeedInvestments() {
  const { t } = useLanguage();
  const w = useWorkspace();
  const [draft, setDraft] = useState<SeedInvestment | null>(null);
  const [unlockDraft, setUnlockDraft] = useState<Record<string, { date: string; amount: string }>>({});

  const set = (patch: Partial<SeedInvestment>) => setDraft(d => d ? { ...d, ...patch } : d);

  async function addInvestment() {
    if (!draft) return;
    if (!draft.project || !draft.token || !draft.payDate || !draft.payEur || !draft.agreedTokens) {
      toast.error(t('Täytä vähintään projekti, token, maksupäivä, eurosumma ja tokenmäärä.'));
      return;
    }
    await w.saveSeeds([...w.seeds, draft]);
    setDraft(null);
    toast.success(t('Seed-sijoitus tallennettu'));
  }

  async function removeInvestment(id: string) {
    if (!confirm(t('Poistetaanko seed-sijoitus? Verotukseen vietyjä tapahtumia ei poisteta.'))) return;
    await w.saveSeeds(w.seeds.filter(s => s.id !== id));
    toast.success(t('Seed-sijoitus poistettu'));
  }

  async function addUnlock(inv: SeedInvestment) {
    const d = unlockDraft[inv.id];
    if (!d?.date || !d.amount) return;
    const updated = w.seeds.map(s => s.id === inv.id
      ? { ...s, received: [...s.received, { id: crypto.randomUUID(), date: toIso(d.date), amount: d.amount }] }
      : s);
    await w.saveSeeds(updated);
    setUnlockDraft(prev => ({ ...prev, [inv.id]: { date: '', amount: '' } }));
    toast.success(t('Vapautuminen kirjattu'));
  }

  async function exportToTax(inv: SeedInvestment) {
    const rows = exportableTransactions(inv);
    if (!rows.length) { toast.error(t('Ei vietävää: kirjaa ensin maksu ja vastaanotetut tokenit.')); return; }
    const updated = w.seeds.map(s => s.id === inv.id ? markExported(s) : s);
    await w.saveSeeds(updated, [...w.transactions, ...rows]);
    toast.success(`${rows.length} ${t('tapahtumaa viety verotukseen')}`);
  }

  return <>
    <PageHeading title={t('Krypto-seed-sijoitukset')} description={t('Kirjaa kryptoprojektien seed-kierrokset (USDC/USDT-maksu), tokenien vapautumiset ja vie ne verolaskelmaan.')}
      action={<Button disabled={w.busy} onClick={() => setDraft(newSeedInvestment())}><Plus size={16} />{t('Uusi seed-sijoitus')}</Button>} />

    <div className="warning-box" style={{ marginBottom: 24 }}>
      <strong>{t('Näin seed-sijoitukset menevät verotukseen')}</strong>
      <p>{t('USDC- tai USDT-maksu on krypton luovutus, joka kirjataan myyntinä. Tokenien hankintahinnaksi tulee maksamasi eurosumma jaettuna tokenmäärällä. Vapautuminen itsessään ei ole veronalaista tuloa, vaan vero syntyy vasta myynnistä. Tarkista erityistapaukset Verohallinnon ohjeesta.')}</p>
    </div>

    {draft && <section className="settings-section" style={{ marginBottom: 24 }}>
      <h2>{t('Uusi seed-sijoitus')}</h2>
      <div className="form-grid">
        <Field label="Projekti"><input value={draft.project} onChange={e => set({ project: e.target.value })} placeholder={t("Esimerkiksi Nova Protocol")} /></Field>
        <Field label="Token"><input value={draft.token} onChange={e => set({ token: e.target.value.toUpperCase() })} placeholder="NOVA" /></Field>
        <Field label="Verkko"><input value={draft.network} onChange={e => set({ network: e.target.value })} placeholder="Ethereum" /></Field>
        <Field label="Tokenin sopimus"><input value={draft.contract} onChange={e => set({ contract: e.target.value })} placeholder={t("0x… (valinnainen)")} /></Field>
        <Field label="Maksupäivä"><input type="datetime-local" value={toInput(draft.payDate)} onChange={e => set({ payDate: toIso(e.target.value) })} /></Field>
        <Field label="Maksettu euroina"><input inputMode="decimal" value={draft.payEur} onChange={e => set({ payEur: e.target.value })} placeholder="2000" /></Field>
        <Field label="Maksuvaluutta"><select value={draft.payCurrency} onChange={e => set({ payCurrency: e.target.value as 'USDC' | 'USDT' })}><option>USDC</option><option>USDT</option></select></Field>
        <Field label="Maksettu kryptomäärä"><input inputMode="decimal" value={draft.payCryptoAmount} onChange={e => set({ payCryptoAmount: e.target.value })} placeholder="2000" /></Field>
        <Field label="Sovittu tokenmäärä"><input inputMode="decimal" value={draft.agreedTokens} onChange={e => set({ agreedTokens: e.target.value })} placeholder="10000" /></Field>
        <Field label="Launch-päivä"><input type="datetime-local" value={toInput(draft.launchDate)} onChange={e => set({ launchDate: toIso(e.target.value) })} /></Field>
        <Field label="Omistusmalli"><select value={draft.model} onChange={e => set({ model: e.target.value as SeedInvestment['model'] })}>
          <option value="locked">{t('Koko määrä omassa hallussa launchista, lukittuna')}</option>
          <option value="tranches">{t('Tokenit saapuvat omistukseen erissä')}</option>
        </select></Field>
        <Field label="Alussa vapautuva osuus %"><input inputMode="decimal" value={draft.initialUnlockPct} onChange={e => set({ initialUnlockPct: e.target.value })} /></Field>
        <Field label="Vapautusjakso (kk)"><input inputMode="numeric" value={String(draft.unlockMonths)} onChange={e => set({ unlockMonths: Number(e.target.value) || 0 })} /></Field>
      </div>
      <Field label="Muistiinpanot"><textarea value={draft.notes} onChange={e => set({ notes: e.target.value })} rows={2} /></Field>
      <div className="dialog-actions">
        <Button variant="ghost" onClick={() => setDraft(null)}>{t('Peruuta')}</Button>
        <Button disabled={w.busy} onClick={addInvestment}>{t('Tallenna')}</Button>
      </div>
    </section>}

    {w.seeds.length === 0 && !draft && <div className="empty-activity">
      <Sprout size={40} style={{ margin: '0 auto 10px', color: 'var(--muted-foreground)' }} />
      <h3>{t('Ei seed-sijoituksia vielä')}</h3>
      <p>{t('Kun osallistut seed-kierrokselle, kirjaa maksu ja tokenien vapautumisaikataulu tähän.')}</p>
    </div>}

    {w.seeds.map(inv => {
      const unit = unitCost(inv);
      const received = receivedTotal(inv);
      const remaining = remainingToReceive(inv);
      const schedule = vestingSchedule(inv);
      const pending = exportableTransactions(inv).length;
      const ud = unlockDraft[inv.id] ?? { date: '', amount: '' };
      return <section key={inv.id} className="settings-section" style={{ marginBottom: 24 }}>
        <div className="section-heading">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Sprout size={18} />{inv.project} <span className="badge muted">{inv.token}</span></h2>
          <span className="count-badge">{inv.model === 'locked' ? t('Lukittu kokonaismäärä') : t('Vapautuu erissä')}</span>
        </div>
        <div className="metric-grid" style={{ marginBottom: 18 }}>
          <div className="metric-card"><div className="metric-label">{t('Sijoitettu')}</div><div className="metric-value">{euro(Number(inv.payEur) || 0)}</div><div className="metric-foot">{inv.payCryptoAmount} {inv.payCurrency} · {fmtDate(inv.payDate)}</div></div>
          <div className="metric-card"><div className="metric-label">{t('Hankintahinta / token')}</div><div className="metric-value">{unit ? `${unit.toDecimalPlaces(6).toString()} €` : '—'}</div><div className="metric-foot">{inv.agreedTokens} {inv.token}</div></div>
          <div className="metric-card"><div className="metric-label">{t('Vastaanotettu')}</div><div className="metric-value">{received.toString()} / {inv.agreedTokens}</div><div className="metric-foot">{t('Jäljellä')} {remaining.toString()} {inv.token}</div></div>
        </div>

        {schedule.length > 0 && <>
          <h3 style={{ marginBottom: 8 }}>{t('Suunniteltu vapautumisaikataulu')}</h3>
          <div className="table-scroll" style={{ marginBottom: 18 }}><table>
            <thead><tr><th>{t('PÄIVÄMÄÄRÄ')}</th><th>{t('MÄÄRÄ')}</th><th>{t('TILA')}</th></tr></thead>
            <tbody>{schedule.map((p, i) => {
              const got = inv.received[i];
              return <tr key={i}><td>{fmtDate(p.date)}</td><td className="numeric">{Number(p.amount).toLocaleString('fi-FI', { maximumFractionDigits: 4 })} {inv.token}</td>
                <td>{got ? <span className="badge success"><Check size={10} /> {t('Vastaanotettu')} {fmtDate(got.date)}</span> : <span className="badge muted">{t('Odottaa')}</span>}</td></tr>;
            })}</tbody>
          </table></div>
        </>}

        {inv.received.length > 0 && <>
          <h3 style={{ marginBottom: 8 }}>{t('Kirjatut vapautumiset')}</h3>
          <div className="table-scroll" style={{ marginBottom: 18 }}><table>
            <thead><tr><th>{t('PÄIVÄMÄÄRÄ')}</th><th>{t('MÄÄRÄ')}</th><th>{t('VEROTUKSEEN')}</th></tr></thead>
            <tbody>{inv.received.map(u => <tr key={u.id}><td>{fmtDate(u.date)}</td><td className="numeric">{u.amount} {inv.token}</td>
              <td>{inv.exportedUnlockIds.includes(u.id) ? <span className="badge success">{t('Viety')}</span> : <span className="badge warning">{t('Ei viety')}</span>}</td></tr>)}</tbody>
          </table></div>
        </>}

        {inv.model === 'tranches' && <div className="form-grid" style={{ marginBottom: 14 }}>
          <Field label="Vapautumisen päivä"><input type="datetime-local" value={ud.date} onChange={e => setUnlockDraft(prev => ({ ...prev, [inv.id]: { ...ud, date: e.target.value } }))} /></Field>
          <Field label="Vapautunut määrä"><input inputMode="decimal" value={ud.amount} onChange={e => setUnlockDraft(prev => ({ ...prev, [inv.id]: { ...ud, amount: e.target.value } }))} placeholder="500" /></Field>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}><Button variant="ghost" disabled={w.busy} onClick={() => addUnlock(inv)}><Plus size={14} />{t('Kirjaa vapautuminen')}</Button></div>
        </div>}

        <div className="dialog-actions" style={{ justifyContent: 'space-between' }}>
          <Button variant="ghost" disabled={w.busy} onClick={() => removeInvestment(inv.id)}><Trash2 size={14} />{t('Poista')}</Button>
          <Button disabled={w.busy || pending === 0} onClick={() => exportToTax(inv)}>
            <ArrowUpRight size={14} />{pending > 0 ? `${t('Vie verotukseen')} (${pending})` : t('Viety verotukseen')}
          </Button>
        </div>
        {inv.notes && <p className="field-help" style={{ marginTop: 10 }}>{inv.notes}</p>}
      </section>;
    })}
  </>;
}
