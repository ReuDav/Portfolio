/**
 * A PHP REST API bázis-URL-je (a frontend a Vercelen, az API a tárhelyen fut).
 * Helyi fejlesztéskor a VITE_API_BASE változóval (pl. .env.local) felülírható.
 */
export const API_BASE = (
	import.meta.env.VITE_API_BASE || 'https://api.legyelinformatikus.hu'
).replace(/\/$/, '');

/** Mennyi ideig fogadjuk el a korábban lekért osztály-adatot (ms). */
const CACHE_TTL = 300_000;

/**
 * slug -> { expires, data }
 * A tárhely válaszideje így csak ritkán kerül a kiszolgálás útjába.
 * @type {Map<string, { expires: number, data: any }>}
 */
const classCache = new Map();

/**
 * @typedef {{ ok: true, data: any } | { ok: false, status: number }} ClassResult
 */

/**
 * Egy évfolyam adatai az API-ról (rövid ideig cache-elve).
 *
 * A hiba oka számít: valódi 404 csak akkor jön vissza, ha az API is 404-et
 * adott (ismeretlen osztály). Minden más – 5xx, hálózati hiba, értelmezhetetlen
 * válasz – `503`, mert az átmeneti kiesés, nem hiányzó tartalom.
 *
 * @param {typeof fetch} fetchFn
 * @param {string} slug
 * @returns {Promise<ClassResult>}
 */
export async function fetchClass(fetchFn, slug) {
	const now = Date.now();
	const cached = classCache.get(slug);

	if (cached && cached.expires > now) {
		return { ok: true, data: cached.data };
	}

	/** @type {Response} */
	let response;

	try {
		response = await fetchFn(`${API_BASE}/api/class?class=${encodeURIComponent(slug)}`);
	} catch {
		// Hálózati hiba / DNS / timeout: az API nem elérhető.
		return { ok: false, status: 503 };
	}

	if (response.status === 404) {
		return { ok: false, status: 404 };
	}

	if (!response.ok) {
		return { ok: false, status: 503 };
	}

	try {
		const payload = await response.json();
		const data = payload?.data ?? null;

		// 200, de nincs benne használható adat: szerződésszegés az API felől.
		if (!data) {
			return { ok: false, status: 503 };
		}

		classCache.set(slug, { expires: now + CACHE_TTL, data });

		return { ok: true, data };
	} catch {
		return { ok: false, status: 503 };
	}
}
