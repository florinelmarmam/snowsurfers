# Derdeluș — document de predare (stare la v1.10 · 31.12.2026)

## Ce este
Joc original de săniuș pseudo-3D, într-un singur fișier `index.html` (canvas + JavaScript, singura bibliotecă externă e Firebase, pentru multiplayer). Patru personaje: Vulpea, Iepurele, Lupul, Bursucul. Patru trasee, ultimul e „Valea Capcanelor".

- Repo GitHub: `florinelmarmam/snowsurfers`, ramura `main`, fișierul `index.html` din rădăcină.
- Site (GitHub Pages): https://florinelmarmam.github.io/snowsurfers/ (pentru a ocoli cache-ul: `?v=110`).
- Versiune publicată: **v1.10**, commit `819444e`. Sursa de adevăr e `index.html` din `main`.

## Reguli de lucru (obligatorii)
1. **Sunetele se validează întâi ca fișiere .wav trimise în conversație.** Abia după validare intră în `index.html`.
2. **Jocul rămâne original**: fără nume, personaje, artă sau niveluri din alt joc.
3. **Nu se publică fără un „Urcă vX pe main" explicit.** După fiecare push se urmărește rularea „pages build and deployment" (`gh run watch`) și se confirmă doar la succes. O dată, la începutul proiectului, rulările au stat blocate 12 ore; cauza a rămas necunoscută.
4. Eticheta de versiune din meniu (`id="ver"`, format `v1.10 · 31.12.2026`) se crește la fiecare versiune. Verificarea automată de versiune (`verCheck`) citește exact acest format.
5. Lucru pe etape: o captură sau o probă înainte de a aplica peste tot, confirmare la fiecare etapă.
6. Răspunsuri în română, directe; nelămuririle prin formular cu opțiuni. La erori, se verifică întâi codul propriu, cu test, fără presupuneri.
7. Asistentul nu poate asculta sunetele și nu poate descărca de pe site-uri de sunete sau imagini (rețea restricționată). Sunetele reale le descarcă Florin (folosește `pixabay.com/sound-effects`) și le trimite în conversație.

## Ce există în v1.10
- **Condus**: avânt la start, salt, frână, reparație din mers cu o apăsare (viteza maximă scade la 80% cât repară), sania stricată trage ușor într-o parte doar peste 60% avarie.
- **Niveluri de adversari** (doar la un jucător): Fulg (implicit), Remarcabil, Legendar; recorduri separate pe nivel. În multiplayer adversarii folosesc vechile valori (nivel ascuns 3).
- **Trasee**: ture de 3200/3600/4000/3400 m; obstacole mari la 2/3 din numărul inițial; crenguțe și pietricele care încetinesc cu 35% și pot fi sărite de oricine; câte 3 petice de gheață în plus pe tur; un deal lung în plus pe fiecare traseu. Regulă la toate dealurile: dacă intri în salt la începutul dealului, eviți o parte din încetinire.
- **Animale care traversează** (doar la un jucător, pe fiecare tur): 2 miei, 6 șoareci, 4 șobolani, 5 veverițe, 2 pisici, 1 urs, 3 ciori; câte unul în plus din fiecare în Valea Capcanelor. Șoarecii, șobolanii și veverițele nu au efect; mielul încetinește; pisica sare din copac și te face să aluneci; ursul în două labe nu poate fi sărit, în patru labe îl sare doar iepurele; ciorile pot fi doar ocolite (lovesc dacă sari). Animalele stau la cel puțin 25 m de semnele galbene.
- **Personaje**: umbre și lumini, contur; la lovitură ochii sar din orbite 0,7 s; la depășire limbă lungă care flutură, apoi râs, apoi bombănitul celui depășit.
- **Sunet de limbă scoasă**: înregistrare reală („tongue sounds", freesound_community, de pe Pixabay; ultimele 0,66 s), inclusă în fișier ca mp3 în base64 (`RAZZ_B64`), redată cu alt ton pe fiecare personaj și în trei forme alese la întâmplare (urcă-coboară, două note, tremurat). Licența trebuie verificată de Florin pe pagina sunetului.
- **Văi în formă de căldare (v1.11, pe ramura de lucru, nepublicat pe `main`)**: trei văi pe fiecare traseu (`bowl` în `MAPS`: început, lungime, începutul și lungimea cheilor). Fundul e mai lat decât pârtia, pereții de zăpadă pot fi urcați cu sania și te aduc înapoi. Două din cele trei văi au **chei**: fundul se îngustează la circa 10 m între pereți de stâncă de 13 m, care nu pot fi trecuți; izbirea de stâncă înseamnă 50% avarie și răsturnare. În chei sunt **avalanșe** care blochează jumătate de pârtie (unele căzute, altele cad când te apropii), iar în jurul lor **tufișuri** care nu pot fi sărite și taie viteza la jumătate. Pe fundul văii sunt mai multe pericole (cu până la 15% mai multe obstacole mari pe tur, plus crenguțe, pietricele și gheață) și câte doi **mistreți** pe vale: cel adormit poate fi sărit, cel treaz nu și atacă o dată. Cheile, avalanșele și tufișurile se deduc din `bowl`, în blocul `MAPS.forEach` de sub tabel. Avalanșa care cade și mistreții sunt locali (un jucător); în multiplayer nu au fost testați.
- **Ajutoare**: semnal pe butonul Repară, indicii la prima cursă, verificare automată de versiune din meniu.

## Repere în cod
`MAPS`, `DIFF` și `lvl()`, `stepRacer`, `aiSteer`, `social()` (depășiri), `emote` cu tabelele `EMO` și `SND`, `drawRacer(r, front)`, `drawFace(d, face, look, r)`, `tint`, `SPR` (sprite-uri), `CRIT`, `buildCritters`, `crittersStep`, `knockDown`, `hillAt`, `sayRazz`, `razzLoad`, `sayAnimal`, `tips`, `verCheck`. Etapa 4: `bowlK`, `gorgeK`, `bowlGeo`, `bowlEdge`, `bowlY`, `bowlSlope`, `bowlSeg` (desenul văii și al stâncii), `behindRock`, `avalStep`, `SPR.aval`, `SPR.boar`, `SPR.bush`, `sayBoar`, `sayAvalanche`, `sayRock`. Proiecție: `proj(x,z)`, jumătatea lățimii pârtiei `HW = 7`.

Pentru teste automate există `window.__game` (`obs`, `ices`, `crit`, `racers`, `player`, `track`, `state`, `setTrack`, `toLaunch`, `push`, `jump`, `knock`, `emote`, `cx`, `razz`, `gorges`). Testele se rulează cu Playwright, emulând un Pixel 7.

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
- `harness.html` + `render_wav.js` — redau sunetele sintetizate într-un .wav pentru validare. Atenție: `harness.html` conține o copie a funcțiilor de sunet din joc, făcută la v1.9; dacă se schimbă vocile în `index.html`, copia trebuie adusă la zi.
- `razz.js` — varianta de lucru a sunetului de limbă scoasă (are și forma 4, scoasă din joc).
- `tongue_original.mp3` — înregistrarea originală, întreagă, de pe Pixabay.

Fișierele .wav de probă validate în sesiunea veche nu sunt în repo (aproape 10 MB); sunetele validate sunt deja în `index.html`.

## Ce urmează
**Etapa 4 e făcută și validată de Florin** (formă, stâncă, mistreț, tufiș, sunete), în `index.html` de pe ramura `claude/clever-ptolemy-d4w2il`, cu eticheta v1.11 · 01.01.2027. Nu e pe `main`: se urcă doar la „Urcă v1.11 pe main".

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
