import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, FileText, ShieldCheck, Sprout, Upload, Wallet, Calculator, Globe } from 'lucide-react';
import { useLanguage } from './language';
import heroAsset from '@/assets/hero-chains.png.asset.json';

const features = [
  { icon: Upload, title: 'CSV-tuonti pörsseistä ja lompakoista', text: 'Coinbase, Binance, Kraken ja lohkoketjuviennit. Sarakkeet tunnistetaan automaattisesti ja kaksoiskappaleet ohitetaan.' },
  { icon: Calculator, title: 'FIFO-laskenta Suomen säännöillä', text: 'Luovutusvoitot ja -tappiot, hankintameno-olettama 20 % / 40 % sekä steikkaus-, lainaus- ja louhintatulot.' },
  { icon: Sprout, title: 'Krypto-seed-sijoitukset', text: 'Kirjaa seed-kierrokset, USDC/USDT-maksut ja tokenien kuukausittaiset vapautumiset suoraan verolaskelmaan.' },
  { icon: FileText, title: 'Veroraportti PDF:nä', text: 'Vuosiyhteenveto, palveluntarjoajakohtainen erittely ja FIFO-liite OmaVeroa varten — suomeksi tai englanniksi.' },
  { icon: ShieldCheck, title: 'Tietosi pysyvät laitteellasi', text: 'Ei tiliä, ei kirjautumista. Tapahtumat ja alkuperäiset CSV-tiedostot säilyvät vain tämän selaimen muistissa.' },
  { icon: Globe, title: 'Vuoden 2026 säännöt', text: 'Suomalaiset ja ulkomaiset palveluntarjoajat erotellaan raportissa uusien ilmoitussääntöjen mukaisesti.' },
];

const steps = [
  { n: '1', title: 'Tuo CSV-tiedostot', text: 'Lataa tapahtumahistoria pörssistä tai lompakosta ja pudota tiedosto sovellukseen.' },
  { n: '2', title: 'Tarkista tiedot', text: 'Sovellus merkitsee puuttuvat hinnat, epäilyttävät tokenit ja luokittelemattomat siirrot tarkistettavaksi.' },
  { n: '3', title: 'Lataa veroraportti', text: 'Saat valmiin PDF-raportin laskentaperusteineen ja syötät luvut OmaVeroon.' },
];

const coins = ['BTC', 'ETH', 'SOL', 'USDC', 'BNB'];

export function Landing() {
  const { t, localize, language, setLanguage } = useLanguage();
  return (
    <div className="landing">
      <header className="landing-nav">
        <span className="brand"><img src="/logo.svg" alt="" className="brand-logo" width="34" height="34" /><span>Crypto<span className="brand-fi">Vero</span></span></span>
        <div className="landing-nav-right">
          <a href="https://www.vero.fi/henkiloasiakkaat/omaisuus/sijoitukset/virtuaalivaluutat/" target="_blank" rel="noreferrer">{t('Verohallinnon ohjeet')}</a>
          <select className="language-select" aria-label="Language / Kieli" value={language} onChange={e => setLanguage(e.target.value as 'fi' | 'en')}>
            <option value="fi">Suomi</option>
            <option value="en">English</option>
          </select>
          <Link to="/yleiskatsaus" className="landing-cta-small">{t('Avaa työtila')}</Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-text">
          <span className="landing-badge">{t('Suomalainen kryptoverotyökalu · vuoden 2026 säännöt')}</span>
          <h1>{t('Kryptojen veroilmoitus')}{' '}<span className="landing-accent">{t('ilman päänsärkyä')}</span></h1>
          <p className="landing-lead">{t('Tuo tapahtumat pörsseistä ja lompakoista, anna sovelluksen laskea FIFO-voittosi ja lataa valmis veroraportti OmaVeroa varten.')}</p>
          <ul className="landing-checks">
            <li><Check size={16} />{t('Ei tiliä eikä vuosimaksua — tiedot pysyvät laitteellasi')}</li>
            <li><Check size={16} />{t('FIFO-laskenta, hankintameno-olettama ja steikkaustulot')}</li>
            <li><Check size={16} />{t('Ainoa työkalu, jossa krypto-seed-sijoitukset mukana')}</li>
          </ul>
          <div className="landing-actions">
            <Link to="/tuo" className="landing-cta">{t('Aloita ilmaiseksi')}<ArrowRight size={17} /></Link>
            <Link to="/yleiskatsaus" className="landing-cta-ghost">{t('Katso demotilaa')}</Link>
          </div>
        </div>
        <div className="landing-hero-visual">
          <img src={heroAsset.url} alt={t('Lohkoketjuverkko ja kryptovaluutat')} />
          <div className="landing-coins">{coins.map(c => <span key={c} className={`landing-coin landing-coin-${c.toLowerCase()}`}>{c}</span>)}</div>
        </div>
      </section>

      <section className="landing-section">
        <h2>{t('Kaikki kryptoverotukseen yhdessä paikassa')}</h2>
        <p className="landing-sub">{t('Suunniteltu suomalaiselle kryptosijoittajalle — ei kirjanpitäjille, ei tilikausimaksuja.')}</p>
        <div className="landing-grid">
          {features.map(f => (
            <div key={f.title} className="landing-card">
              <span className="landing-card-icon"><f.icon size={20} /></span>
              <h3>{localize(f.title)}</h3>
              <p>{localize(f.text)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section landing-how">
        <h2>{t('Näin se toimii')}</h2>
        <div className="landing-steps">
          {steps.map(s => (
            <div key={s.n} className="landing-step">
              <span className="landing-step-n">{s.n}</span>
              <h3>{localize(s.title)}</h3>
              <p>{localize(s.text)}</p>
            </div>
          ))}
        </div>
        <div className="landing-final">
          <Wallet size={22} />
          <div>
            <strong>{t('Valmis kokeilemaan?')}</strong>
            <p>{t('Avaa työtila ja tuo ensimmäinen CSV-tiedosto — tai katso ensin demotilaa esimerkkitiedoilla.')}</p>
          </div>
          <Link to="/tuo" className="landing-cta">{t('Aloita ilmaiseksi')}<ArrowRight size={17} /></Link>
        </div>
      </section>

      <footer className="landing-footer">
        <span>{t('© ')}{new Date().getFullYear()}{t(' CryptoVero')}</span>
        <span>{t('Suunniteltu Suomen verotukseen · Ei virallinen veroasiakirja · EUR')}</span>
      </footer>
    </div>
  );
}
