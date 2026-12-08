/**
 * Kliensoldali hibajelentés.
 *
 * A hibák a saját originre mennek (`/error-report`), onnan továbbítja a
 * szerveroldali végpont a hibagyűjtő szolgáltatásnak. Így a böngésző nem lát
 * tokent, és nincs CORS-kérés sem.
 *
 * Oldalanként legfeljebb MAX_PER_PAGE esemény megy ki, azonos hibát csak
 * egyszer küldünk (a dedupe kulcs: típus + státusz + üzenet + útvonal).
 */

// Szándékosan nem `/api/...`: az a névtér a PHP API-hoz (és a dev proxyhoz) tartozik.
const ENDPOINT = '/error-report';
const MAX_PER_PAGE = 20;
const MAX_MESSAGE = 500;
const MAX_URL = 300;

/** @type {Set<string>} */
const sent = new Set();

/** @type {boolean} */
let disabled = false;

/**
 * @param {unknown} value
 * @param {number} limit
 * @returns {string}
 */
function cut(value, limit) {
	const text = typeof value === 'string' ? value : String(value ?? '');

	return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

/**
 * A jelentett URL-t útvonallá alakítja. A saját originen maradó címeknél csak az
 * útvonal és a query megy ki, hogy ne kerüljön domain a gyűjtőbe.
 *
 * @param {unknown} value
 * @returns {string}
 */
function toPath(value) {
	const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';

	try {
		const url = value instanceof URL ? value : new URL(String(value ?? ''), base);

		return url.origin === base ? `${url.pathname}${url.search}` : url.href;
	} catch {
		return '';
	}
}

/**
 * @param {unknown} error
 * @returns {string}
 */
export function describeError(error) {
	if (error instanceof Error) {
		return `${error.name}: ${error.message}`;
	}

	if (typeof error === 'string') {
		return error;
	}

	try {
		return JSON.stringify(error);
	} catch {
		return 'Ismeretlen hiba';
	}
}

/**
 * Egy hiba elküldése a saját végpontnak. Böngészőn kívül (SSR) nem csinál semmit.
 *
 * @param {{ kind: string, message: unknown, status?: unknown, url?: unknown }} input
 */
export function reportClientError(input) {
	if (disabled || typeof window === 'undefined' || !input || !input.kind) {
		return;
	}

	const status = Number(input.status) || 0;
	const message = cut(input.message, MAX_MESSAGE);
	// Sikertelen navigációnál nem az aktuális oldal a lényeges, hanem a cél, ezért
	// a hívó megadhatja (a `handleError` eseményének URL-je).
	const path =
		(input.url === undefined ? '' : toPath(input.url)) ||
		`${window.location.pathname}${window.location.search}`;
	const key = `${input.kind}|${status}|${message}|${path}`;

	if (sent.has(key)) {
		return;
	}

	if (sent.size >= MAX_PER_PAGE) {
		// Egy oldalletöltés alatt ennyi elég; a továbbiak csak terhelnék a gyűjtőt.
		disabled = true;
		return;
	}

	sent.add(key);

	const body = JSON.stringify({
		kind: input.kind,
		message,
		status,
		url: cut(path, MAX_URL),
		referrer: cut(document.referrer, MAX_URL),
		userAgent: cut(navigator.userAgent, MAX_URL),
		ts: new Date().toISOString()
	});

	try {
		if (navigator.sendBeacon) {
			// Same-origin, ezért nincs preflight; oldalelhagyáskor is elküldi.
			navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
			return;
		}

		void fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body,
			keepalive: true
		}).catch(() => {});
	} catch {
		// A hibajelentés hibája soha ne törje meg az oldalt.
	}
}
