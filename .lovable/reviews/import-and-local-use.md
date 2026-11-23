# Tuonnin ja henkilökohtaisen käytön tarkistus

## Sääntö
Valittu CSV ei saa vaihtua demotilan avaamisen vuoksi. Tuonti, tarkistus ja raportit toimivat ilman kirjautumista. Omat tiedot säilyvät tällä laitteella, demotiedot pysyvät erillisinä, ja CSV-päivämäärät normalisoidaan samalla tavalla ennen laskentaa.

## Luetut kohdat ja tulos
| Kohta | Tulos |
| --- | --- |
| Yleiskatsauksen kaikki tuontilinkit | Sama tuontisivu; ei kirjautumisohjausta. Laskenta käyttää työtilan ISO-aikaleimoja. |
| Yhteinen valikko, kieli ja demotilasta poistuminen | Kirjautumislinkit poistettu. Demosta poistuminen palauttaa omat tiedot muuttamatta niitä. |
| Tuontisivun tiedostovalinta ja pudotus | Sama tiedostonluku ja CSV-jäsennin; UTF-8-tunniste säilyy alkuperäistä latausta varten. |
| Usean tiedoston kohdistus, esikatselu ja vahvistus | Sama yhteinen jäsennin ja rivikohdistus; tallennus laitteelle ilman tiliä. Kaksoiskappaleet ohitetaan. |
| Demotilan avaaminen valittujen tiedostojen kanssa | Säilyttää valitut tiedostot; ei korvaa niitä sovelluksen esimerkillä. |
| Demotilan avaaminen ilman valittuja tiedostoja | Lataa olemassa olevan esimerkin erilliseen demotyötilaan; henkilökohtaiset tiedot eivät muutu. |
| Työtilan avaus, tallennus ja korjaushistoria | IndexedDB; tallennus valmistuu ennen onnistumista. Demomuutos ei kirjoita henkilökohtaiseen tallennukseen. |
| Tapahtumasivu, suodattimet ja korjausikkuna | Ei kirjautumisvaatimusta; korjaukset tallentuvat samaan työtilaan. Päivämääräkenttä tuottaa ISO-ajan. |
| Historiallinen hinta ja tokenin markkinatiedot | Uudet julkiset viitehaut ilman tiliä; vastaanottavat vain valuutan/ajan tai julkisen sopimuksen/verkon. Internet on tarpeen. Vanhoja yksityisiä toimintoja ei avattu julkisiksi. |
| Vuosiraportti, FIFO ja PDF | Käyttävät samaa paikallista työtilaa ja determinististä laskentaa. Tarkistusvaatimukset ovat ennallaan. |
| CSV-viennit raportista, tapahtumista ja asetuksista | Sama vientitoiminto, alkuperäiset tunnisteet ja ISO-ajat; ei kirjautumista. |
| Asetukset: tiedostolista, alkuperäinen CSV, poistot | Käyttävät paikallisia tietoja; vahvistus ennen poistoa. Ei pilvitallennuskutsuja. |
| JSON-varmuuskopio ja palautus | Sisältää alkuperäiset tiedostot ja korjaukset. Kelvoton kopio ei korvaa tallennettua työtilaa; korvaus vahvistetaan. |
| Vanha salasanan palautussivu | Ohjaa asetuksiin; tässä versiossa ei ole salasanaa. |
| Vanha loadWorkspace/saveWorkspace/processCsv sekä tax_workspaces/tax_audit ja tiedostopolitiikat | Luettu; suojaukset ja aiemmat tallenteet ennallaan. Käyttöliittymä ei kutsu niitä. |
| Taustatyöt ja muut tuontipäätteet | Sovelluksen lähdekoodissa ei ole muita tuontityöntekijöitä tai ajastettuja tuontipolkuja. |
| Asennus | Manifesti ja kuvakkeet; ei offline-välimuistia käyttäjän valinnan mukaisesti. Varsinainen laiteasennus tarkistetaan julkaistusta osoitteesta, ei esikatselussa. |

Pilveen aiemmin tallennettuja tietoja, käyttöoikeuksia tai esimerkkirivejä ei muutettu. Paikalliset tiedot eivät ole selainprofiilin muilta käyttäjiltä salattuja; tästä kerrotaan asetuksissa. Verosäännöt ja keskeneräisten verotapausten rajaukset ovat ennallaan.

## Ajetut tarkistukset
25 automaattista testiä läpäisty. Selaimessa tarkistettu kaikkien 220 Coinbase-rivin tuonti ilman tiliä, säilyminen uudelleenavaamisen jälkeen, kommenttikorjauksen säilyminen, kaksoiskappaleiden ohitus, demotilan erillisyys, JSON-varmuuskopio ja palautus toisessa tyhjässä työtilassa, täsmälleen alkuperäinen CSV-lataus, yksittäisen tiedoston poisto, esimerkkitietojen korjaus/poissulkeminen ja PDF/CSV-lataukset. Suomen- ja englanninkielinen puhelinnäkymä sekä tietokonenäkymä tarkistettu. Tuonnissa ei tehty yksityisiä pilvi-, kirjautumis- tai tallennuskutsuja eikä syntynyt suorituksenaikaisia virheitä. Manifesti, sivun manifestilinkki ja molemmat kuvakkeet palautuvat oikein. Fyysistä laiteasennusta ei voitu tarkistaa julkaisemattomasta esikatselusta. Ulkoisten hintapalveluiden vastauksia ei tässä tarkistuksessa ajettu.