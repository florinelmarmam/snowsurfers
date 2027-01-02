# Derdeluș — document de predare (stare la v1.17 · 01.01.2027)

## Ce este
Joc original de săniuș pseudo-3D, într-un singur fișier `index.html` (canvas + JavaScript, singura bibliotecă externă e Firebase, pentru multiplayer). Patru personaje: Vulpea, Iepurele, Lupul, Bursucul. Patru trasee, ultimul e „Valea Capcanelor".

- Repo GitHub: `florinelmarmam/snowsurfers`, ramura `main`, fișierul `index.html` din rădăcină.
- Site (GitHub Pages): https://florinelmarmam.github.io/snowsurfers/ (pentru a ocoli cache-ul: `?v=110`).
- Versiune publicată: **v1.17** (01.01.2027; commitul e ultimul „v1.17" din `git log main`). Versiuni dinainte: v1.16 (`012809f`), v1.15 (`cfe6055`), v1.14 (`885e6e7`), v1.13 (`e3d6f95`), v1.12 (`127a641`), v1.11 (`fbd1589`), v1.10 (`819444e`). Sursa de adevăr e `index.html` din `main`.

## Reguli de lucru (obligatorii)
1. **Sunetele se validează întâi ca fișiere .wav trimise în conversație.** Abia după validare intră în `index.html`.
2. **Jocul rămâne original**: fără nume, personaje, artă sau niveluri din alt joc.
3. **Nu se publică fără un „Urcă vX pe main" explicit.** După fiecare push se urmărește rularea „pages build and deployment" (`gh run watch`) și se confirmă doar la succes. O dată, la începutul proiectului, rulările au stat blocate 12 ore; cauza a rămas necunoscută.
4. Eticheta de versiune din meniu (`id="ver"`, format `v1.17 · 01.01.2027`) se crește la fiecare versiune. Verificarea automată de versiune (`verCheck`) citește exact acest format.
5. Lucru pe etape: o captură sau o probă înainte de a aplica peste tot, confirmare la fiecare etapă.
6. Răspunsuri în română, directe; nelămuririle prin formular cu opțiuni. La erori, se verifică întâi codul propriu, cu test, fără presupuneri.
7. Asistentul nu poate asculta sunetele și nu poate descărca de pe site-uri de sunete sau imagini (rețea restricționată). Sunetele reale le descarcă Florin (folosește `pixabay.com/sound-effects`) și le trimite în conversație.

## Ce există în v1.17
- **Condus**: avânt la start, salt, frână, reparație din mers cu o apăsare (viteza maximă scade la 80% cât repară), sania stricată trage ușor într-o parte doar peste 60% avarie.
- **Niveluri de adversari** (doar la un jucător): Fulg (implicit), Remarcabil, Legendar; recorduri separate pe nivel. În multiplayer adversarii folosesc vechile valori (nivel ascuns 3).
- **Trasee**: ture de 3200/3600/4000/3400 m; obstacole mari la 2/3 din numărul inițial; crenguțe și pietricele care încetinesc cu 35% și pot fi sărite de oricine; câte 3 petice de gheață în plus pe tur; un deal lung în plus pe fiecare traseu. Regulă la toate dealurile: dacă intri în salt la începutul dealului, eviți o parte din încetinire.
- **Animale care traversează** (doar la un jucător, pe fiecare tur): 2 miei, 6 șoareci, 4 șobolani, 5 veverițe, 2 pisici, 1 urs, 3 ciori; câte unul în plus din fiecare în Valea Capcanelor. Șoarecii, șobolanii și veverițele nu au efect; mielul încetinește; pisica sare din copac și te face să aluneci; ursul în două labe nu poate fi sărit, în patru labe îl sare doar iepurele; ciorile pot fi doar ocolite (lovesc dacă sari). Animalele stau la cel puțin 25 m de semnele galbene.
- **Personaje**: umbre și lumini, contur; la lovitură ochii sar din orbite 0,7 s; la depășire limbă lungă care flutură, apoi râs, apoi bombănitul celui depășit.
- **Sunet de limbă scoasă**: înregistrare reală („tongue sounds", freesound_community, de pe Pixabay; ultimele 0,66 s), inclusă în fișier ca mp3 în base64 (`RAZZ_B64`), redată cu alt ton pe fiecare personaj și în trei forme alese la întâmplare (urcă-coboară, două note, tremurat). Licența trebuie verificată de Florin pe pagina sunetului.
- **Văi în formă de căldare (noi în v1.11)**: trei văi pe fiecare traseu (`bowl` în `MAPS`: început, lungime, începutul și lungimea cheilor). Fundul e mai lat decât pârtia, pereții de zăpadă pot fi urcați cu sania și te aduc înapoi. Două din cele trei văi au **chei**: fundul se îngustează la circa 10 m între pereți de stâncă de 13 m, care nu pot fi trecuți; izbirea de stâncă înseamnă 50% avarie și răsturnare. În chei sunt **avalanșe** care blochează jumătate de pârtie (unele căzute, altele cad când te apropii), iar în jurul lor **tufișuri** care nu pot fi sărite și taie viteza la jumătate. Pe fundul văii sunt mai multe pericole (cu până la 15% mai multe obstacole mari pe tur, plus crenguțe, pietricele și gheață) și câte doi **mistreți** pe vale: cel adormit poate fi sărit, cel treaz nu și atacă o dată. Cheile, avalanșele și tufișurile se deduc din `bowl`, în blocul `MAPS.forEach` de sub tabel. Avalanșa care cade și mistreții sunt locali (un jucător); în multiplayer nu au fost testați.
- **Vreme (nouă în v1.12)**: șase stări (`WX_P`: senin, nori, fulgi, ninsoare, ceață, amurg), fiecare = [ninsoare, ceață, nori, întuneric]. Cursa pornește cu o stare la întâmplare și trece prin 1–3 schimbări, întinse pe `WX_LEN` metri și anunțate prin mesaj. Vremea e funcție de distanță (`wxAt(z)`), deci aceeași pentru toți în același loc; în multiplayer se alege după traseu și numărul de ture. Efecte: ninsoarea scade răspunsul la viraj cu până la 30% și viteza maximă cu până la 6%; ceața și ninsoarea scurtează distanța de vedere (`VIS`) și distanța la care adversarii văd obstacolele.
- **Imagini calculate (noi în v1.12)**: stâncile, pietricelele și buștenii, plus patru ceruri (zi senină, apus, înnorat, furtună; `WX_SKY`, `SKY`) sunt imagini, nu desene. Le produce `dev/gen_sprites.py` (forme 3D cu textură, lumină și zăpadă; originale, fără fotografii) în `dev/sprites/`, iar `dev/embed_sprites.py` le pune în `index.html`, în blocul dintre `/*SPRITES-BEGIN*/` și `/*SPRITES-END*/`. Desenele vechi au rămas ca rezervă, dacă imaginile nu se încarcă. Restul decorului (personaje, brazi, munți, om de zăpadă, tufișuri, pereți de stâncă) e tot desenat — Florin a cerut realism și a ales „întâi doar obstacolele", apoi cerul.
- **Titlul pe cer (nou în v1.17)**: pe ecranul de reglaje panoul e pe toată înălțimea, fără fond; `#menuHead` stă sus pe cer (`margin-bottom:auto`), iar fondul închis e pe `#tabPlay`. Spațierea aerisită e într-un `@media (min-height:700px)`; sub 700 rămâne varianta strânsă. `dev/test_meniu.js` verifică 412×839, 412×750 și 360×680.
- **Vânat mic (nou în v1.16)**: în Supraviețuire, carnivorele (doar lupul) prind și pisici (`SV.cat` = +12% forță, sania își pierde direcția o secundă) și șobolani (`SV.rat` = +8%), fără daune și fără trântă; cifrele sunt alese de asistent. Mesajele de vânat sunt ținute 1,6 s (`toastHold`, al treilea argument al lui `toast`), ca să nu fie acoperite de „Buf!" sau „Gheață!". Echilibrul lupului față de ceilalți nu e măsurat.
- **Meniu în două ecrane (nou în v1.15)**: primul ecran (`#menu.home`, `menuHome`, `homeUi`) are doar titlul, versiunea și cele două butoane mari cu explicație; după alegere vine ecranul de reglaje, compact (antet `#menuHead` cu săgeată înapoi `btnHome` și eticheta `gtTag`, rândul `#modeRow` cu „Instrucțiuni"), făcut să încapă fără derulare (verificat de `dev/test_meniu.js` pe 412×839 și 360×680, nu pe telefon real). Stilurile compacte sunt sub `#menu:not(.home)`.
- **Supraviețuire (nouă în v1.14, doar la „Un jucător")**: al doilea fel de cursă, ales din meniu cu butoanele mari „Întrecere" / „Supraviețuire" (`gtype`, `setGtype`, `surv()`). Cursa nu are sosire: traseul se construiește cu `SURV_LAPS` = 30 de ture. Toate cifrele sunt în `SV` și sunt alese de asistent, validate de Florin doar „par bune":
  - sania se uzează 1% pe km la mers, plus loviturile ca în Întrecere; se repară doar cu bani (10 bani și 25% forță pentru o reparație completă); legatul saniei rupte costă 3 bani și 8% forță și o lasă 70% stricată;
  - bani (`loot`, `picksBuild`, `survPick`, `SPR.coin`): aur = 2, argint = 1; pe jos, pe margine (1–3 de aur), în aer (doar din săritură, marcați cu halou și săgeți) sau după un obstacol mare; cei luați de un adversar dispar;
  - forța scade în timp (10 minute de la plin la zero) și la reparat; se reface din tufe cu fructe (`SPR.berry`; vulpe, iepure, bursuc) sau din vânat (vulpe, lup, bursuc: intră cu sania în miel sau mistreț, sunt trântiți și sania ia daune mari) — `DIET`;
  - iese din cursă (`survOut`) cel căruia i se rupe sania și nu are cu ce s-o lege; clasament după distanță; record pe traseu în `localStorage` (`derdelus.surv.<hartă>`);
  - vremea se schimbă la 0,9–1,8 km, iar ceața ține cel mult 600 m (ramura `surv()` din `wxBuild`);
  - adversarii joacă după aceleași reguli, dar nu caută banii și hrana;
  - **nefăcut**: Supraviețuire în multiplayer (concurs) — cerută de Florin, rămasă ca etapă următoare. Butonul e stins la „Mai mulți jucători".
  - Atenție la nume: `picks` e lista butoanelor de personaj din meniu; lista de bani se numește `loot` (o coliziune de nume a golit o dată portretele).
- **Noi în v1.13**:
  - Decor calculat: munții (`mount0`, o imagine colorată după cer pe o pânză ascunsă; `MTINT`, `mntCv`), doi brazi (`fir0/1`), omul de zăpadă, două tufișuri, crenguța, grămada de avalanșă, cabana. Clasele `Fir` și `Scene` și funcțiile `render_mount`, `render_cliff` din `dev/gen_sprites.py`. Imaginile mari sunt salvate cu paletă de 255 de culori.
  - Pereții de stâncă din chei au textură (`cliff.jpg`, `cliffTex(side)`): textura e colorată o singură dată pentru fiecare perete și desenată peste fiecare bucată, până la 120 m. Florin a ales-o știind că încetinește: în `dev/test_fps.js` (browser fără ecran, doar comparație) 41 de cadre/s în chei cu textură, 60 fără. Amestecul „overlay” la fiecare cadru dădea 27 — de evitat.
  - Cerul din meniu trece prin cele patru ceruri, câte 10 secunde.
  - Sunet la ciocnirea cu tufișul (`sayBush`, validat de Florin).
  - Multiplayer: animalele sunt pornite și aici (`buildCritters` în `beginMp`). Stau în aceleași locuri la toți, dar fiecare telefon le simulează pe ale lui; la fel avalanșa care cade. Verificat doar local (`dev/test_multi_local.js`, un singur jucător), nu pe două telefoane.
  - Au rămas desenate: personajele, animalele, stegulețele, indicatoarele, gheața.
- **HUD**: locul în cursă e scris explicit („Locul 1 din 4").
- **Ajutoare**: semnal pe butonul Repară, indicii la prima cursă, verificare automată de versiune din meniu.

## Repere în cod
`MAPS`, `DIFF` și `lvl()`, `stepRacer`, `aiSteer`, `social()` (depășiri), `emote` cu tabelele `EMO` și `SND`, `drawRacer(r, front)`, `drawFace(d, face, look, r)`, `tint`, `SPR` (sprite-uri), `CRIT`, `buildCritters`, `crittersStep`, `knockDown`, `hillAt`, `sayRazz`, `razzLoad`, `sayAnimal`, `tips`, `verCheck`. Etapa 4: `bowlK`, `gorgeK`, `bowlGeo`, `bowlEdge`, `bowlY`, `bowlSlope`, `bowlSeg` (desenul văii și al stâncii), `behindRock`, `avalStep`, `SPR.aval`, `SPR.boar`, `SPR.bush`, `sayBoar`, `sayAvalanche`, `sayRock`. Vreme și imagini: `wxBuild`, `wxAt`, `wxStep`, `wxFog`, `drawSky`, `skyImg`, `sprite`, `IMG`, `boulder` (desenul de rezervă). Proiecție: `proj(x,z)`, jumătatea lățimii pârtiei `HW = 7`.

Pentru teste automate există `window.__game` (`obs`, `ices`, `crit`, `racers`, `player`, `track`, `state`, `setTrack`, `toLaunch`, `push`, `jump`, `knock`, `emote`, `cx`, `razz`, `gorges`, `setWx`, `wx`). Testele se rulează cu Playwright, emulând un Pixel 7.

## Folderul `dev/` (unelte, nu fac parte din joc)
Se rulează cu `node dev/<fișier>.js` din rădăcina repo-ului; capturile și fișierele .wav rezultate apar în `dev/` și sunt ignorate de git.
- `test_cursa.js` — 45 s de cursă liberă în Valea Capcanelor, raportează erorile de pagină.
- `test_animale.js` — ciocnirile cu animalele și capturi cu ele.
- `test_capturi.js` — capturi cu personajele din spate și cu expresiile de impact și limbă.
- `test_depasire.js` — secvența limbă, râs, bombănit la depășire și decodarea înregistrării.
- `test_caldare.js` — capturi din prima vale de pe Derdelușul satului (intrare, perete, chei, avalanșe) și o coborâre liberă.
- `test_mistret.js` — numărul de pericole din vale, capturi cu mistrețul și cele patru reguli de ciocnire.
- `test_tufis.js` — pozițiile tufișurilor, capturi și efectul lor, cu și fără salt.
- `test_vai.js` — pe toate cele patru trasee: ce conține fiecare vale, 60 s de cursă liberă și capturi la intrarea în chei (`SCURT=1` sare peste cursă).
- `sunete_etapa4.js` + `render_etapa4.js` — varianta de probă a sunetelor de mistreț, avalanșă și stâncă și redarea lor în `etapa4_sunete.wav`; sunetele validate sunt în `index.html`.
- `test_vreme.js` — capturi cu fiecare stare de vreme și curse libere de 40 s pe senin, ninsoare și ceață.
- `test_obstacole.js` — capturi de aproape cu cele trei stânci, cei trei bușteni și pietricelele.
- `gen_sprites.py` (Python cu numpy și Pillow; `PREV=1` pentru previzualizare rapidă; un obstacol durează circa 2 minute) și `embed_sprites.py` — vezi „Imagini calculate".
- `test_decor.js` (capturi de aproape cu decorul), `test_multi_local.js`, `test_fps.js` — vezi „Noi în v1.13". `sunet_tufis.js` + `render_tufis.js`: proba de sunet a tufișului.
- `test_meniu.js` — cele două ecrane de meniu: capturi, încape fără derulare, portrete, pornirea cursei.
- `test_vanat.js` — ce mănâncă lupul, vulpea și iepurele când intră într-un animal și ce mesaj rămâne pe ecran.
- `test_supr.js` — Supraviețuire: monede și tufe pe tură, uzură, costul reparației, ieșirea din cursă, portretele din meniu; face capturi.
- `harness.html` + `render_wav.js` — redau sunetele sintetizate într-un .wav pentru validare. Atenție: `harness.html` conține o copie a funcțiilor de sunet din joc, făcută la v1.9; dacă se schimbă vocile în `index.html`, copia trebuie adusă la zi.
- `razz.js` — varianta de lucru a sunetului de limbă scoasă (are și forma 4, scoasă din joc).
- `tongue_original.mp3` — înregistrarea originală, întreagă, de pe Pixabay.

Fișierele .wav de probă validate în sesiunea veche nu sunt în repo (aproape 10 MB); sunetele validate sunt deja în `index.html`.

## Ce urmează
Supraviețuire în multiplayer (concurs: câștigă cine rezistă cel mai mult), după ce Florin testează echilibrul la un jucător. Direcția cerută de Florin e mai mult realism; următorii candidați ar fi restul decorului desenat (brazi, munți, om de zăpadă, tufișuri, pereții de stâncă), doar la cererea lui.

## Deschise / amânate
- Multiplayerul nu a fost testat pe nicio versiune de la v1.1 încoace.
- Niciun test pe telefon real făcut de asistent; nicio cursă completă pe turele dublate.
- Reîncărcarea automată la versiune nouă nu a fost confirmată de Florin.
- Avantajul saltului la dealul lung poate fi prea mare (17,5 m/s fără salt față de 28 m/s cu salt, la intrare cu 30 m/s).
- Sunetele animalelor: „destul de bune pentru moment"; pot fi înlocuite cu înregistrări reale.
- Campionat: mai târziu. Animale în multiplayer: mai târziu, sincronizate. Aplicație Android: amânată.
- Artefactul public Claude (slug `a288b103-24a4-4e84-8088-9de17f205bda`) e pe o versiune veche; se actualizează doar la cerere și cu `FIREBASE_CONFIG = null`.
- Etapa 4: nicio măsurătoare de cadre pe secundă pe telefon; stânca desenează multe poligoane pe cadru.
- Etapa 4: pe ecranul îngust al telefonului, pereții de zăpadă ai văii se văd mai ales în depărtare, nu lângă sanie.
- Etapa 4: tufișul nu are sunet propriu; cifra de încetinire (50%) a fost aleasă de asistent din „cu 15% mai mult decât crenguțele" și nu a fost confirmată explicit.
- v1.12: `index.html` are circa 775 KB (240 KB la v1.11), din cauza imaginilor; neverificat timpul de încărcare pe telefon.
- v1.12: procentele vremii (aderență, viteză, vizibilitate) sunt alese de asistent; vremea nu are sunet; nu există cer de noapte cu stele.
- v1.13: `index.html` are circa 1,05 MB; neverificat timpul de încărcare și fluiditatea pe telefon, mai ales în chei.
- v1.14: echilibrul Supraviețuirii nu e măsurat (cât rezistă adversarii, dacă e prea ușor); sunetul monedei e pus fără .wav de validare, cu acordul lui Florin; „nesfârșit" înseamnă 30 de ture.

## În lucru pe ramura de lucru (nepublicat): refacerea celor patru trasee
Florin a cerut trasee cu peisaj propriu (01.01.2027) și a trimis poze de reper (doar reper; nu intră în joc). Ordinea etapelor: satul, apoi restul, cu confirmare la fiecare.
- **Cerința pe trasee**: 1. Derdelușul satului (sat, ulițe, margine de pădure, pârâiașe); 2. Serpentina (chei, lacuri, pereți cu țurțuri, 2 tuneluri de conifere și 2 drumuri înguste pe tură, peșteră de gheață); 3. Valea Capcanelor (pădure, văi-căldare, podețe întregi și rupte, prăpăstii de sărit, animale pe zone: pădure fără miel și șobolan, văi fără pisică și șoareci, peșteră de gheață); 4. Pe crestele munților, în locul Dealului Mare (cărări înguste pe creastă, pereți de zăpadă tăiați, fără urși și mistreți sus, salt mare de pe un prag urmat de un jgheab de gheață). Pe creste și în văi înguste: arcade și stâlpi de stâncă (idee luată din capturi ale altui joc; forma se face în stilul nostru, nu se copiază).
- **Răspunsuri din formular**: animalele traseului 3 pe zone; cine nu sare prăpastia cade, pierde 30% din sanie și e repus după ea; gardurile și balustradele sunt obstacol; pârâul se trece pe podeț sau prin săritură.
- **Etapa 1, făcută (neconfirmată de Florin)**: `MAPS[0]` are `zone` și `stream`; `zoneAt`, `fenceD`, `streamNear`, `streamStep`, `streams`; `SPR.house` (imagini `house0`, `house1`, `barn` din `dev/gen_sprites.py`, funcția `house`; fum desenat în joc), `SPR.fpost` (gard și balustradă, desenate cu linii în perspectivă). Traseul 1 nu mai are chei și avalanșe. Test: `dev/test_sat.js`. `dev/test_tufis.js` rulează acum pe Serpentina.
- **Reparat pe ramură, dar greșit în v1.14–v1.17 de pe main**: rândul „Forță / Bani" apare și în Întrecere (gol), fiindcă `hidden` nu ascunde un element cu `display:flex`.
- **Etapa 1, după observațiile lui Florin (02.01.2027)**: satul e împărțit în bucăți scurte, alternate cu margine de sat (`margine` = case pe stânga, `margine2` = pe dreapta) și pădure; pârâul are gheață la maluri, apă care curge, bolovani și semne înainte.
- **Etapa 2, Serpentina, făcută (neconfirmată)**: `per:[84,35]` (mai multe curbe); zone noi: `tunel` (tunel de conifere: brazi deși la margine + `SPR.bough`), `brazi` (drum îngust între conifere), `lac` / `lac2` (lac pe dreapta / stânga, desenat în `drawGround`, cu gard), `gheata` (peșteră: `SPR.icering`, felii la 4 m); `SPR.icicle` pe pereții tuturor cheilor (toate traseele). `lakeK`, `tunK`, `cached` (desene scumpe făcute o dată într-o imagine), `curDz`. `fenceD` dă și marginea tunelurilor și a peșterii (mesaj „Brad!" / „Perete!"). Test: `dev/test_serp.js`.
- **Viteza de desenare** pe calculatorul de test (fără placă grafică): 30–40 cadre/s în tunelul de conifere și în peșteră, 50–60 în rest. Costul e suprafața desenată, nu numărul de obiecte. Pe telefon nu e măsurat.
- **Etapa 3, Valea Capcanelor, făcută (neconfirmată)**: `MAPS[3]` are în plus `chasm` (prăpăstii, 6 m, intră în lista `streams` cu `chasm:true`; `drawChasm`; `r.pit` în `stepRacer`: 1,8 s, apoi repus dincolo cu 30% stricăciune), `stream` cu valoarea 2 = podeț rupt (de sărit), `vale` (de unde până unde sunt văile: animale pe zone în `buildCritters`, copaci rari, bolovani și `SPR.spire`), `arch` (`SPR.rockarch`), `icy` (țurțuri dese). `streams` se sortează după z la sfârșitul lui `buildTrack` (altfel `streamStep` sare peste prăpăstii). Capcană: `emote(r, 'crash')` pornește rostogolirea (`r.crash`); pentru cădere se folosește `'hit'`. Test: `dev/test_valea.js`.
- **Rămas din cerere**: etapa 4 (Pe crestele munților, în locul Dealului Mare, cu ordinea 3 = Valea, 4 = Creste) și saltul mare de pe prag urmat de jgheabul de gheață.


**Refacerea aspectului elementelor noi (după „parcă arată mai artificiale”; nepublicat).** Utilizatorul a bifat: casele, gard/podeț/pârâu/lac, peștera și prăpastia, tunelul/arcada/țurțurii, copacii. Ce s-a schimbat:
- Imagini calculate noi în `dev/gen_sprites.py`: case văzute din trei sferturi (`house(..., yaw, pile)`; `Scene.R` rotește scena), brazi înalți `FirT` (`firT0/1`, folosiți de `SPR.fir` când `h >= 8`), stânci din mai multe blocuri `Crag` (`rockarch`, `spire0..2`), țurțuri `icicles()` (`icicle0..2`). Bolta tunelului (`canopy`) NU se calculează direct (dura peste 45 de minute): `dev/gen_canopy.py` o compune din `firT0/1` aplecați și tot el luminează vârfurile brazilor înalți, care ies aproape negre din calcul. După orice recalculare a `firT*`: `python3 dev/gen_canopy.py`, apoi `python3 dev/embed_sprites.py`.
- Peștera de gheață nu mai e din felii-sprite: `caveSeg()` desenează în `drawGround` un perete continuu (CB bucăți de la podea peste boltă), cu textura `iceTex()` (textura de stâncă, colorată în albastru); `behindCave(o)` ascunde ce e după perete. Din `icering` a rămas doar dealul cu gura peșterii (`first`).
- Pârâu: maluri neregulate (`edge`/`band` în bucla de pâraie); prăpastie: buze zimțate, perete cu `cliffTex`, cornișă și țurțuri; podeț: scânduri cu nuanțe diferite; gard: prăjini și stâlpi cu volum. Lacul a rămas neschimbat.
- Țurțurii nu mai trec de creasta peretelui (`itop`).
- **Pârâul, refăcut a doua oară** (utilizatorul: „nicio legătură cu un pârâu adevărat”, „malurile erau linii drepte”; a trimis o poză de reper: apă aproape neagră, maluri groase de zăpadă albă). Un pârâu care doar taie drumul se vede de la înălțimea saniei ca o dungă. Acum vine din depărtare de-a lungul drumului pe partea `sm.side` (lungime `sm.rib`, cel mult 120 m; `ribD(sm, z, sd)`), cotește, trece drumul și pleacă drept în partea cealaltă. Firul de pe margine se desenează în bucla de sol din `drawGround`; decorul din calea lui e scos la sfârșitul `buildTrack`. Fără gheață turcoaz; ondulația malurilor la trecere e mare (0,6) intenționat: una mică se vede ca linie dreapta. Fizica trecerii e neschimbată (fâșie dreaptă de 3,6 m), deci apa desenată poate diferi cu până la circa 1 m de cea din calcul. Firul de pe margine e doar decor.
- **Lacul, refăcut în stilul pârâului** (cerut de utilizator): `lakeGeo(z)` dă partea, malul dinspre drum și malul celălalt (lacul are acum mal opus și se închide la capete; înainte apa mergea până la 70 m). Apă închisă cu reflex de cer spre malul opus, maluri de zăpadă neregulate, fără gheață turcoaz; brazi și bolovani pe malul opus, bolovani ninși în apă (decor marcat `rib:1`). Gardul spre lac și fizica sunt neschimbate.
- **Salt mai lung la viteză mare** (cerut): `jumpLen(v)` = 1 până la 26 m/s, crește liniar la 1,3 la 40 m/s. Vârful e același; se lungește timpul în aer (`r.vy` împărțit la factor, gravitația saltului `r.gk` = 20/factor², repusă la 0 la aterizare). Se aplică și adversarilor.
- **Avalanșa se poate sări prin partea joasă** (cerut): `avalH(o, x)` dă înălțimea grămezii (0,7 m la marginea dinspre mijlocul văii, 1,3 m la jumătate, 4 m la perete); cine e mai sus de atât când trece de ea nu o lovește (mesaj „Peste avalanșă!”). Imaginea grămezii nu s-a schimbat. Adversarii tot o ocolesc. Test: `dev/test_salt.js`.
- **Lacul înghețat cu drum pe dig** (cerut, înlocuiește varianta cu apă închisă de mai sus): în zonele `lac`/`lac2` drumul trece pe un dig, cu gheață pe ambele părți (`lakeGeo` dă `a` = începutul gheții, `b` = malul de pe partea mare, `b2` = malul de pe partea mică; la capete malurile se strâng spre drum). Gardul spre lac a dispărut. `shoreD(z, sd)` = până unde se poate merge; pe gheață `vmax` × 0,87 în loc de frâna de lângă pistă; de mal te lovești ca de gard (mesaj „Mal!”). Pe ultimii 62 m ai lacului, bolovani din 4 în 4 m și tufișuri din 8 în 8 m pe mal duc înapoi spre pistă (decor, fără lovire). Adversarii rămân pe pistă; pe gheață nu sunt obstacole sau bani. Test: `dev/test_lac.js`.
- La sfârșitul cursei, numele traseului apare sus, mare (`#finTrack`), cu numărul de ture sau „Supraviețuire” dedesubt.
- **Traseul 4, „Pe crestele munților”** (înlocuiește „Dealul Mare”; ordinea e acum Satul, Serpentina, Valea Capcanelor, Crestele). Traseele au `id` pentru recorduri (`bestKey`, `survKey` folosesc `MAP.id || mapIdx`), deci recordurile de pe Valea Capcanelor se păstrează; cele de pe Dealul Mare rămân nefolosite. Animalele în plus de pe Valea se dau acum după `MAP.vale`, nu după index.
  - Prima treime (până la ~1.380 m) e amestec: margine de sat, pârâu cu podeț, căldare, tunel de conifere, lac, pârâu de sărit, drum între brazi, urcuș. Apoi zona alpină, din segmente scurte.
  - Zone noi: `nameti` (drum tăiat prin zăpadă adâncă: pereți de ~4,5 m, oprire în perete ca la gard, mesaj „Nămete!”, drum cu 30% mai îngust) și `creasta` (drum cu 42% mai îngust, fără margini; cine trece cu 1 m de marginea drumului cade pe povârniș: `r.pit` cu `side`, 30% din sanie, repus la ~18 m mai în față). `zoneK(z, fel)` = cât de adânc în zonă (0..1, rampă de 30 m la capete); `MAP.ridge` = traseul are asemenea zone.
  - Desen: `ridgeSeg` (povârniș din 4 fâșii cu textura de stâncă de la chei până la 64 m, valea la 62 m dedesubt cu păduri, poieni și râu înghețat, în ceață; pereții de zăpadă cu straturi). În zonele de creastă banda de teren pe toată lățimea nu se mai desenează. `behindCave` ascunde și ce e după cotul unui drum între nămeți.
  - Pe creastă și între nămeți rămân doar obstacolele pe lângă care se poate trece; fără troiene, polei sau decor pe margine (doar fanioane și stâlpi de stâncă, `spire`, pe buză). Animalele nu apar pe drum îngust (regula veche), deci nici urși sau mistreți pe creste.
  - `ramp:[[z, lungimea golului, 1 = de gheață]]`: trambulină (`kicker`) urmată de un gol; sania e aruncată automat (`r.gk` = 12, zbor de 1,7–2,1 s, vârf ~4,3 m, ~48 m la 30 m/s). Adversarii nu mai sar singuri înaintea ei. `icez` = drum de gheață (direcția răspunde la 30%).
  - Test: `dev/test_creste.js` (capturi `dev/creste_*.png`, cădere, nămeți, trambuline, o tură cu adversari). `dev/test_valea.js` are acum `T = 2`; `test_animale` și `test_cursa` folosesc indexul 2 pentru Valea.
  - Viteză de desenare pe mașina de test: nămeți 60, creastă 50, trambulină 60 cadre/s.
- **În tuneluri nu mai ninge** (cerut, toate traseele): în tunelul de conifere și în peștera de gheață (`tunK` la poziția saniei) rămân 6% din fulgi, duși pieziș de curent și căzând mai încet; albirea aerului de la ninsoarea deasă scade la fel. Pe drumul îngust dintre brazi (`brazi`) ninge normal, fiindcă e deschis deasupra.
- Capcană la capturi: `__game.push()` pornește „Avânt”, care desenează linii albe radiale de viteză — nu sunt o eroare de desen.
- `index.html` a crescut de la circa 1,2 MB la circa 1,66 MB (imaginile noi).