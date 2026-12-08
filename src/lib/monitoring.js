/**
 * Kliensoldali hibajelentés.
 *
 * A böngésző a saját originre küld (`/error-report`), onnan továbbítja a
 * szerveroldali végpont a gyűjtőnek: így token nem kerül a kliensbe, és nincs
 * CORS. Ez a modul csak a küldést intézi (dedupe + oldalankénti limit); a
 * mezők hosszát és típusát a végpont ellenőrzi, mert az már nem megbízható.
 */

// Szándékosan nem `/api/...`: az a névtér a PHP API-hoz (és a dev proxyhoz) tartozik.
const ENDPOINT = '/error-report';
const MAX_PER_PAGE = 20;
// Csak az üzenetet vágjuk itt: a 20-as limit mellett ez tartja a törzset a
// végpont 8 KB-os határa alatt, hogy egy hosszú hibaüzenet ne essen el 413-mal.
const MAX_MESSAGE = 500;

/** @type {Set<string>} */
const sent = new Set();

/**
 * Melyik oldalhoz tartozik a `sent` halmaz. A navigációs hiba a *megcélzott*
 * oldalra szól, ezért ez a cím nem feltétlenül a látható oldal.
 */
let framePath = currentPath();

/** @returns {string} */
function currentPath() {
	return typeof location === 'undefined' ? '' : `${location.pathname}${location.search}`;
}

/**
 * Új oldal = új keret: SvelteKit kliensoldali navigáció után a dedupe és a
 * 20-as limit újraindul, különben egy hosszú munkamenetben elfogyna a keret.
 */
export function resetPageReports() {
	sent.clear();
	framePath = currentPath();
}

/**
 * @param {unknown} error
 * @returns {string}
 */
export function describeError(error) {
	if (error instanceof Error) return error.message;
	if (typeof error === 'string') return error;
	if (error && typeof error === 'object' && 'message' in error) return String(error.message);

	return 'Ismeretlen hiba';
}

/**
 * Egy hiba elküldése a saját végpontnak. Böngészőn kívül (SSR) nem csinál semmit.
 *
 * @param {{ kind: string, message: unknown, status?: unknown, path?: string }} input
 */
export function reportClientError(input) {
	if (typeof window === 'undefined') return;

	const message = String(input.message ?? '').slice(0, MAX_MESSAGE);
	const status = Number(input.status) || 0;
	const path = input.path ?? `${location.pathname}${location.search}`;
	const key = `${input.kind}|${status}|${message}|${path}`;

	// A navigációs hiba a megcélzott oldalhoz tartozik, ami még nem a látható
	// oldal: ott új keret nyílik, különben az előző oldal már elhasznált 20-as
	// kerete elnyelné a hibát (a handleError az afterNavigate előtt fut).
	if (path !== framePath) {
		sent.clear();
		framePath = path;
	}

	// Azonos hiba oldalanként egyszer, összesen MAX_PER_PAGE darab.
	if (sent.has(key) || sent.size >= MAX_PER_PAGE) return;

	sent.add(key);

	navigator.sendBeacon(
		ENDPOINT,
		new Blob(
			[
				JSON.stringify({
					kind: input.kind,
					message,
					status,
					url: path,
					referrer: document.referrer,
					userAgent: navigator.userAgent
				})
			],
			{ type: 'application/json' }
		)
	);
}
