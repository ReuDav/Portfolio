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
 * Egy évfolyam adatai az API-ról (rövid ideig cache-elve).
 * @param {typeof fetch} fetchFn
 * @param {string} slug
 * @returns {Promise<any | null>}
 */
export async function fetchClass(fetchFn, slug) {
	const now = Date.now();
	const cached = classCache.get(slug);

	if (cached && cached.expires > now) {
		return cached.data;
	}

	const response = await fetchFn(`${API_BASE}/api/class?class=${encodeURIComponent(slug)}`);

	if (!response.ok) {
		return null;
	}

	try {
		const payload = await response.json();
		const data = payload?.data ?? null;

		if (data) {
			classCache.set(slug, { expires: now + CACHE_TTL, data });
		}

		return data;
	} catch {
		return null;
	}
}
