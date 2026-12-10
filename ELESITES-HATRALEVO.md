# Élesítés – mi van még hátra

Állapot: 2026-12-09. A frontend már élesben fut (PR #1 mergelve, `main` = `e2496ea`),
a 9/programozas oldal 8 anyagot listáz, a 4 új PDF 200-at ad az API-n.

A lista **érték szerint** van rendezve: elöl a legfontosabb, legtöbbet érő teendő.

---

## 1. Két Better Stack uptime monitor (legnagyobb érték, legkevesebb munka)

**Mit ér:** ha a frontend vagy az API leáll (Vercel-hiba, DB-kiesés), e-mail
riasztás jön. Most senki nem jelez, csak a látogató.

**Mi hiányzik:** `BETTER_STACK_API_TOKEN`. A script kész és dry-runnal ellenőrizve,
de monitor még nem létezik.

**Lépések:**

1. Better Stack → Settings → API tokens → **Uptime API tokens** → új token.
2. A tokent ne chatbe írd. Tedd a gitignore-olt `portfolio-frontend/.env.monitors`
   fájlba:

   ```
   BETTER_STACK_API_TOKEN=ide_a_token
   ```

3. Előnézet (nem hoz létre semmit):

   ```bash
   cd portfolio-frontend
   node scripts/setup-monitors.mjs --dry-run
   ```

4. Létrehozás:

   ```bash
   BETTER_STACK_API_TOKEN="$(grep -m1 '^BETTER_STACK_API_TOKEN=' .env.monitors | cut -d= -f2-)" \
     node scripts/setup-monitors.mjs
   ```

5. Ellenőrzés: `GET https://uptime.betterstack.com/api/v2/monitors` ugyanezzel a
   tokennel → 2 monitor, mindkettő `status: up`; vagy a felületen a Monitors lista.

**A két monitor:**

| Monitor | URL | Típus | Kulcsszó |
|---|---|---|---|
| Frontend | `https://legyelinformatikus.hu/` | keyword | `Legyél Informatikus` |
| API | `https://api.legyelinformatikus.hu/api/class?class=9` | keyword | `"slug": "9"` |

Mindkettő 180 másodperces ellenőrzés, e-mail riasztás a fiók címére, 3 perc
kiesés után. A script idempotens: ami már létezik, azt kihagyja.

---

## 2. Better Stack Logs source + két Vercel változó

**Mit ér:** a böngészőben keletkező hibák (JS-kivétel, elutasított promise,
503-as navigáció) megjelennek egy helyen. Most a `/error-report` végpont él
(GET-re 405), de a két változó nélkül 204-gyel eldobja az eseményeket – nem
törik meg semmi, csak nem gyűlik adat.

**Lépések:**

1. Better Stack → **Logs & Traces** → új HTTP(S) source
   (pl. `legyelinformatikus-frontend`).
2. Jegyezd fel a source **ingestion hostját**
   (`https://sXXXXXX.eu-nbg-2.betterstackdata.com`) és a **source tokenjét**.
3. Vercel → Project → Settings → Environment Variables (Production és Preview):
   - `ERROR_LOG_URL` = ingestion host (gyökér-URL, út nélkül)
   - `ERROR_LOG_TOKEN` = source token
   - **Ne** kapjanak `PUBLIC_` előtagot: ezek szerveroldali titkok, a böngésző
     sosem látja őket.
   - `VITE_API_BASE` nem kell: üresen az alapértelmezett
     `https://api.legyelinformatikus.hu` él.
4. Redeploy (a változók csak új deployban élnek).
5. Ellenőrzés: nyisd meg az éles oldalt, a konzolban
   `setTimeout(() => { throw new Error('teszt') })`, majd nézd meg a source
   élő nézetét. Ott meg kell jelennie egy `uncaught` eseménynek.

---

## 3. PHP oldali maradék (kicsi, nagy része már kész)

Élő ellenőrzés 2026-12-09-én (`https://api.legyelinformatikus.hu`):

| Ellenőrzés | Eredmény | Értékelés |
|---|---|---|
| `/diag7f21ab.php` | 404 | **kész**, a diagnosztikai fájl nincs fent |
| `/inc/config.php`, `/inc/repository.php` | 403 | kész, az `inc/` tiltott |
| `/database/schema.sql`, `/.gitignore`, `/MONITORING.md` | 403 | kész, a pont- és dump-fájlok tiltottak |
| PDF fejlécek | `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, 30 nap cache | kész, a `.htaccess` fent van |
| `TRACE /` | 405 | a hoszt (RHProxy) elutasítja |

**Ami még nyitott:**

- **`TraceEnable Off`:** a TRACE-t `.htaccess`-ből nem lehet kikapcsolni, csak
  szerverkonfigurációból. Most a proxy ad 405-öt, ezért ez nem sürgős; ha kell,
  kérni a tárhelyszolgáltatótól.
- **HTTPS kényszerítés:** a `.htaccess` végén a szabály ki van kommentelve. Csak
  akkor kapcsold be, ha az SSL már biztosan jó. Nem blokkoló, mert a Vercel és a
  tárhely is kényszerít.
- **Biztonsági mentés:** a `database/schema.sql` és a patchek importja után
  készüljön egy dump a `c35761_legyel_info_db`-ről. Ez nem élesítési lépés, de
  most van itt az ideje.

---

## Amit nem tudok kívülről ellenőrizni

- Hogy a Vercel `ERROR_LOG_*` változói be vannak-e állítva. Csak egy valódi
  hibajelentés és a Better Stack source nézete mutatja meg.
- Hogy a monitorok léteznek-e. Ehhez a token kell.
