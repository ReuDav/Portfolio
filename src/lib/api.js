/**
 * A PHP REST API bázis-URL-je (a frontend a Vercelen, az API a tárhelyen fut).
 * Helyi fejlesztéskor a VITE_API_BASE változóval (pl. .env.local) felülírható.
 */
export const API_BASE = (
	import.meta.env.VITE_API_BASE || 'https://api.legyelinformatikus.hu'
).replace(/\/$/, '');

/**
 * Egy évfolyam adatai az API-ról.
 * @param {typeof fetch} fetchFn
 * @param {string} slug
 * @returns {Promise<any | null>}
 */
export async function fetchClass(fetchFn, slug) {
	const response = await fetchFn(`${API_BASE}/api/class?class=${encodeURIComponent(slug)}`);

	if (!response.ok) {
		return null;
	}

	try {
		const payload = await response.json();
		return payload?.data ?? null;
	} catch {
		return null;
	}
}
