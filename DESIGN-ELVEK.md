# Design elvek

Irányelv a `portfolio-frontend` felületeihez. Minden dizájn-döntést ezek szerint
kell hozni. A munkamódszer és az animáció szabályai a repó gyökerében lévő
`AGENT-ELVEK.md` fájlban vannak.

A jelenlegi oldal új dizájnt kapott: papír és tinta paletta, Fraunces és
Archivo betűpárosítás, szerkesztőségi elrendezés.

## 1. Egy fókuszpont

- Egy képernyőn vagy szekcióban egyetlen elem az első, amit észreveszünk.
- Ha több elem verseng (badge, második címsor, második kép, mintás háttér),
  azokat törölni kell.
- Sok üres tér. Egy termék, körülötte tér.
- Egy domináns elem, minden más egyértelműen alárendelt.

## 2. Ami tilos (AI-slop jelei)

Tag-ek és pill-ek halmozása, sok dőlt betűs szó, Instrument Serif, negatív
kerning, túl részletes UI, elválasztóvonal mindenhol, sok színárnyalat és
opacitás keverése, keret minden elem körül, bőbeszédű vagy ismétlődő szöveg,
„code breadcrumbs", szekciószámozás (01, 02, 03), eyebrow feliratok, dithering,
ASCII kép, squircle forma, sok monofont, csupa nagybetűs alcím, indokolatlan
gradiens háttér, pont a cím végén.

Helyette: egyedi betűpárosítás (serif + sans), erős hierarchia, kevés elem.

## 3. Döntési szabályok

- **Aesthetic-usability:** a szép felületet könnyebbnek érezzük.
- **Proximity:** a közeli elemek csoportnak olvasódnak.
- **Von Restorff:** egy elem térjen el szándékosan.
- **Zeigarnik:** a befejezetlen feladat megmarad. Mutass haladást.
- **Tesler:** a bonyolultságot az app viselje, ne a felhasználó.
- **Prägnanz:** a legegyszerűbb forma olvasódik a legkönnyebben.
- **Serial position:** a lista eleje és vége marad meg. Oda a lényeg.
- **Progressive disclosure:** alapok elöl, haladó opciók kérésre.
- **Common region:** azonos doboz vagy háttér = csoport.
- **Goal-gradient:** cél közelében erősebb a hajtás.
- **Similarity:** hasonló kinézet = rokon funkció.
- **Recognition over recall:** választani könnyebb, mint emlékezni.
- **Pareto:** a használat 80%-a a funkciók 20%-ából jön. Azt tedd tökéletessé.
- **Occam:** a kevesebb alkatrészes megoldás nyer.
- **Parkinson:** a felület legyen gyorsabb a vártnál.
- **Uniform connectedness:** a vonallal összekötött elemek rokonabbak.
- **Active user:** senki nem olvas kézikönyvet. Kontextusban taníts.
- **Cognitive load:** minden felesleges mentális lépés ki.
- **Default effect:** az alapértelmezés a jó választás legyen.
- **Peak-end:** a csúcs és a befejezés marad meg. A vég legyen erős.

## 4. Tipográfia

- Legfeljebb két fontcsalád: serif + sans, egyedi pár.
- Címsor: `text-wrap: balance`. Bekezdés: `text-wrap: pretty`.
- Ne maradjon egy szó egyedül az utolsó sorban.
- Kis címke ne legyen vékony betű.
- Idézőjel lógjon ki a szövegtömb szélére (hanging punctuation).
- Szám: `font-variant-numeric: tabular-nums`, kódnál áthúzott nulla.
- `-webkit-font-smoothing: antialiased`.

Megjegyzés a projekthez: a CSP `font-src 'self'`, ezért a betűtípusokat
helyben kell kiszolgálni a `static/fonts/` mappából (woff2, latin és latin-ext
részhalmaz a magyar ékezetekhez). A mostani `Ubuntu` csak sans.

## 5. Szín és gradiens

- Az accent szín az, ami hiányzik a lapról, nem a kedvenc szín.
- Minden árnyalat egy hue-ból származik.
- Színes háttéren a vetett árnyék is színes legyen.
- Sürgősséget szavakkal is jelezz, ne csak pirossal.
- Gradiens: a legsötétbb szín horgonyoz, a világos lágyan halványul. Grain
  a banding ellen.
- Fehér szöveg fotón: eased scrim, nem lineáris gradiens.

## 6. Layout és részletek

- Kevesebb igazítási vonal. Optikai igazítás a matematikai helyett.
- Koncentrikus lekerekítés: külső radius = belső radius + padding.
- Border helyett shadow. Border csak elválasztásra.
- Képen 1px-es, 10% opacitású fekete vagy fehér outline.
- Fix méret, hogy a layout ne ugráljon.
- Semmi ne görgessen oldalirányba.
- Mobilon `svh` egység.
- Gombfelirat ne törjön sorba.
- Az átfedő elemek egy csoportként halványuljanak.
- Kiemelés lógjon túl a szövegen.
- Focus ring soha ne tűnjön el.
- Meta tagek és preview-kép minden oldalon.
- Animáció legalább 24 fps, és csak szándékosan.
- Saját design system (tokenek), ne ad hoc értékek.

## 7. Esztétika és kifejezések

Kereséshez és promptokhoz pontos címkék: liminal space, quiet luxury, editorial
brutalism, Swiss design, Bauhaus, Art Deco, risograph, duotone, halftone,
editorial layout, asymmetric grid, negative space, visual hierarchy, rule of
thirds, aurora gradient, mesh gradient, noise texture, glassmorphism, bento
grid, isometric, flat lay, macro, aerial view, rim lighting, chiaroscuro,
paper grain, letterpress, embossing, spot UV.

Blur: foreground blur, background blur, bokeh, tilt-shift, directional motion
blur, zoom blur.

## 8. Képek és eszközök

- Stockfotó helyett múzeumi CC0 gyűjtemény: National Gallery of Art, Cleveland
  Museum of Art.
- Komponens- és effekt-inspiráció: motionsites.ai, transitions.dev,
  beui.dev, boardui.com, evilcharts.com, uiarc.dev, libraries.dev,
  horizonx.ai, bencho.dev, kobra.systems.

## 9. Footer és effektek

- Footer-ötletek: sky swap (az ég színe = az oldal háttere), high key (világos
  Dune-hangulat), anime speedlines, golden hour mesekönyv, kék-fehér duotone,
  olajfestmény, starfield, hatching (sraffozás, ami vezeti a tekintetet).
- Webes effektek: Liquid Cursor Reveal, 3D Page Flythrough, Object Click
  Momentum, Particle Disintegration, Genie Scroll, 3D Product Flip, Click Path
  Reveal, Cylinder Carousel.

## 10. Végellenőrzés

Kész munka előtt ezt mind ellenőrizni kell:

- [ ] Egy fókuszpont van?
- [ ] Nincs orphan szó?
- [ ] Nincs AI-slop jel?
- [ ] A gradiens eased?
- [ ] A focus ring látszik?
- [ ] Nincs oldalirányú görgetés?
- [ ] A gombfeliratok nem törnek?
- [ ] Mobilon `svh` van?
- [ ] Meta tagek és preview-kép rendben?
