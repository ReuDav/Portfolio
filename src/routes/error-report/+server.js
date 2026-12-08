/**
 * Kliensoldali hibák fogadása és továbbítása a hibagyűjtőnek.
 *
 * A böngésző ide, a saját originre küld (nincs CORS, nincs token a kliensen),
 * a végpont pedig a szerveroldali `ERROR_LOG_URL` / `ERROR_LOG_TOKEN` párossal
 * továbbítja az eseményt a Better Stack Logs HTTP API-jára.
 *
 * Ha a két változó nincs beállítva, a végpont csendben eldobja az eseményt
 * (204), tehát a monitorozás bekapcsolása előtt sem törik meg semmi.
 */

// A konfigurációt a folyamat környezetéből olvassuk: ez a dev szerveren és a
// Vercel Node futtatókörnyezetében is ugyanúgy működik.

const MAX_BODY_BYTES = 8192;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const MAX_MESSAGE = 500;
const MAX_FIELD = 300;

const KINDS = new Set(['uncaught', 'unhandledrejection', 'navigation', 'resource']);

/** @type {Map<string, { count: number, reset: number }>} */
const buckets = new Map();

/**
 * Egyszerű, példányonkénti áramláskorlát: a végpont nem gyűjtőtár,
 * csak a nyilvánvaló visszaélést (spam) fogja meg.
 *
 * @param {string} ip
 * @returns {boolean}
 */
function isRateLimited(ip) {
	const now = Date.now();
	const bucket = buckets.get(ip);

	if (!bucket || bucket.reset <= now) {
		if (buckets.size > 5000) {
			buckets.clear();
		}

		buckets.set(ip, { count: 1, reset: now + WINDOW_MS });

		return false;
	}

	bucket.count += 1;

	return bucket.count > MAX_REQUESTS_PER_WINDOW;
}

/**
 * @param {unknown} value
 * @param {number} [limit]
 * @returns {string}
 */
function text(value, limit = MAX_FIELD) {
	return typeof value === 'string' ? value.slice(0, limit) : '';
}

/**
 * @param {number} status
 * @returns {Response}
 */
function empty(status) {
	return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, getClientAddress }) {
	/** @type {string} */
	let ip = 'unknown';

	try {
		ip = getClientAddress();
	} catch {
		// Nem minden futtatókörnyezetben érhető el; a korlát ilyenkor közös.
	}

	if (isRateLimited(ip)) {
		return empty(429);
	}

	const raw = await request.text();

	if (raw.length > MAX_BODY_BYTES) {
		return empty(413);
	}

	/** @type {any} */
	let payload;

	try {
		payload = JSON.parse(raw);
	} catch {
		return empty(400);
	}

	if (!payload || typeof payload !== 'object' || !KINDS.has(payload.kind)) {
		return empty(400);
	}

	const target = (process.env.ERROR_LOG_URL ?? '').trim();
	const token = (process.env.ERROR_LOG_TOKEN ?? '').trim();

	if (!target || !token) {
		// Monitorozás nincs bekapcsolva: az eseményt nem tároljuk.
		return empty(204);
	}

	const status = Number(payload.status) || 0;
	const message = text(payload.message, MAX_MESSAGE) || '(üres hibaüzenet)';

	const event = {
		message: `${payload.kind}: ${message}`,
		level: status >= 500 || payload.kind === 'uncaught' ? 'error' : 'warning',
		source: 'legyelinformatikus/frontend',
		kind: payload.kind,
		status,
		url: text(payload.url),
		referrer: text(payload.referrer),
		user_agent: text(payload.userAgent),
		dt: text(payload.ts, 40) || new Date().toISOString()
	};

	try {
		await fetch(target, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(event)
		});
	} catch {
		// A hibajelentés hibája nem válhat felhasználói hibává.
	}

	return empty(204);
}
