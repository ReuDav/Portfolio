# Monitorozás

Két dolog figyel: kívülről az **uptime** (megállt-e egy végpont), belülről a
**böngészőben keletkező hibák** (JS-kivétel, elutasított promise, 503-as
navigáció). Mindkettő a [Better Stack](https://betterstack.com) ingyenes
csomagjára épül: 10 monitor (3 perces ellenőrzés, e-mail/Slack riasztás) és
100 000 kivétel/hó.

## 1. Kliensoldali hibagyűjtés (a kód már benne van)

Útvonal: `böngésző → /error-report (saját origin) → Better Stack Logs`.

- `src/hooks.client.js` – `window.onerror`, `unhandledrejection`, valamint a
  SvelteKit `handleError` (ide fut be az 503-as navigáció is).
- `src/lib/monitoring.js` – payload, dedupe (azonos hiba oldalanként egyszer),
  oldalanként max. 20 esemény, `navigator.sendBeacon`. A keretet a
  `+layout.svelte` `afterNavigate`-je üríti, tehát kliensoldali navigáció után
  újra 20 esemény mehet ki. A navigációs hiba (`handleError`) a *megcélzott*
  oldalhoz tartozik, ezért a modul ott új keretet nyit: így akkor sem vész el,
  ha az előző oldal már elhasználta a maga 20 eseményét.
- `src/routes/error-report/+server.js` – validálás, méretkorlát (8 KB),
  majd továbbítás a szolgáltatónak. A token **szerveroldalon marad**, a
  böngésző sosem látja. Áramláskorlát nincs: serverless alatt a
  példányonkénti számláló nem védene, a 429-et pedig a böngésző hibaként
  látná – a spamet a szolgáltató limite és a kliensoldali dedupe fogja meg.

Bekapcsolás (két szerveroldali változó kell):

1. Better Stack → **Logs & Traces** → új source (pl. `legyelinformatikus-frontend`).
2. A source **ingestion host**-ja (`https://sXXXXXX.eu-nbg-2.betterstackdata.com`)
   és a **source token**.
3. Vercel → Project → Settings → Environment Variables (Production + Preview):
   - `ERROR_LOG_URL` = ingestion host
   - `ERROR_LOG_TOKEN` = source token

Amíg a két változó üres, a végpont 204-gyel eldobja az eseményeket – semmi nem
törik meg, csak nem gyűlik adat.

## 2. Külső uptime-ellenőrzés

Két monitor, 3 perces ellenőrzéssel:

| Monitor | URL | Típus |
|---|---|---|
| Frontend | `https://legyelinformatikus.hu/` | kulcsszó: `Legyél Informatikus` |
| API | `https://api.legyelinformatikus.hu/api/class?class=9` | kulcsszó: `"slug": "9"` |

A kulcsszavas ellenőrzés nem csak a HTTP-státuszt nézi: ha az API 503-at ad
(adatbázis-kiesés) vagy a Vercel üres hibaoldalt szolgál ki, a kulcsszó
hiányzik → riasztás. Tiszta státuszkód-ellenőrzésnél a „200-as, de üres” válasz
észrevétlen maradna.

Létrehozás API-ból (idempotens, a meglévőket kihagyja):

```bash
# Better Stack → Settings → API tokens → Uptime API tokens
BETTER_STACK_API_TOKEN=... node scripts/setup-monitors.mjs --dry-run   # előnézet
BETTER_STACK_API_TOKEN=... node scripts/setup-monitors.mjs             # létrehozás
```

Vagy kézzel: **Monitors → Create monitor**, a fenti URL-lel, „Alert us when the
keyword is not present” beállítással, 3 perces gyakorisággal. A riasztás
e-mailben megy a fiók e-mail-címére; Slack is köthető.

## Mit gyűjtünk a böngészőből

Csak a hiba tényét és a diagnosztikához szükséges mezőket: hibatípus
(`uncaught` / `unhandledrejection` / `navigation`), üzenet
(max. 500 karakter), HTTP-státusz, oldalútvonal, referrer, user agent,
időbélyeg. `navigation` eseménynél az útvonal a **megcélzott** oldal
(pl. `/9`), nem a hiba pillanatában még látható előző oldal. **Nincs** cookie, beviteli adat, e-mail-cím vagy munkamenet-azonosító.

## Ellenőrzés

- Végpont: `curl -i -X POST localhost:5173/error-report -H 'Content-Type: application/json' -d '{"kind":"navigation","message":"teszt","status":503}'` → `204`.
- Rossz bemenet: `{}` → `400`, 8 KB-nál nagyobb törzs → `413`.
- Böngészőben: a konzolban `setTimeout(() => { throw new Error('teszt') })`, majd a source-ban megjelenő esemény.
