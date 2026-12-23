import { API_BASE } from './api.js';

/**
 * Valódi fájlméretek az API statikus fájljaitól.
 *
 * Az API `size` mezője az adatbázisból jön: 19 anyagnál null, 4 PDF-nél pedig
 * egy korábbi, tömörített változat mérete maradt benne. A statikus PDF/PPTX
 * fájlok nem adnak CORS fejlécet, ezért a böngésző nem tudja lekérdezni a
 * méretüket. A SvelteKit szerveroldala viszont kérhet HEAD-et: a válasz
 * `Content-Length` fejléce a fájl pontos bájtmérete.
 *
 * Csak az API saját docs mappájára kérünk HEAD-et (SSRF védelem), és az
 * eredményt memóriában cache-eljük, hogy ne legyen minden kérésnél hálózat.
 */

/** Csak ezen az originen és útvonalon belül kérhetünk méretet. */
const DOCS_BASE = new URL(`${API_BASE.replace(/\/$/, '')}/static/docs/`);

const TTL_OK = 12 * 60 * 60 * 1000;
const TTL_FAIL = 5 * 60 * 1000;
const TIMEOUT_MS = 2500;
const MAX_ENTRIES = 500;

/** @type {Map<string, { bytes: number | null, expires: number }>} */
const sizeCache = new Map();

/**
 * Engedélyezett dokumentum-URL, vagy null.
 * @param {any} value
 * @returns {string | null}
 */
function allowedDocUrl(value) {
	try {
		const url = new URL(String(value ?? ''), DOCS_BASE);

		if (url.origin !== DOCS_BASE.origin) return null;
		if (!url.pathname.startsWith(DOCS_BASE.pathname)) return null;

		return url.href;
	} catch {
		return null;
	}
}

/**
 * Egy fájl valódi mérete bájtban, HEAD kéréssel (cache-elve).
 * @param {typeof fetch} fetchFn
 * @param {string} url
 * @returns {Promise<number | null>}
 */
async function headSize(fetchFn, url) {
	const now = Date.now();
	const cached = sizeCache.get(url);

	if (cached && cached.expires > now) {
		return cached.bytes;
	}

	let bytes = null;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

	try {
		const response = await fetchFn(url, { method: 'HEAD', signal: controller.signal });

		if (response.ok) {
			const length = Number(response.headers.get('content-length'));

			if (Number.isFinite(length) && length > 0) {
				bytes = Math.floor(length);
			}
		}
	} catch {
		// Hálózati hiba vagy időtúllépés: az API méretére esik vissza a hívó.
	} finally {
		clearTimeout(timer);
	}

	if (sizeCache.size >= MAX_ENTRIES) {
		sizeCache.clear();
	}

	sizeCache.set(url, { bytes, expires: now + (bytes === null ? TTL_FAIL : TTL_OK) });

	return bytes;
}

/**
 * A megjelenítendő dokumentumok `size` mezőjét a fájl valódi méretével tölti
 * ki. Ha egy fájl mérete nem kérdezhető le, marad az API értéke (akár null).
 * Az eredeti objektumokat nem módosítja, mert azok a fetchClass
 * memória-cache-ében élnek.
 *
 * @param {typeof fetch} fetchFn
 * @param {any[]} documents
 * @returns {Promise<any[]>}
 */
export async function withDocumentSizes(fetchFn, documents) {
	if (!Array.isArray(documents) || documents.length === 0) {
		return documents;
	}

	/** @type {Set<string>} */
	const urls = new Set();

	for (const doc of documents) {
		const url = allowedDocUrl(doc?.url);

		if (url) urls.add(url);
	}

	if (urls.size === 0) {
		return documents;
	}

	/** @type {Map<string, number>} */
	const sizes = new Map();

	await Promise.all(
		[...urls].map(async (url) => {
			const bytes = await headSize(fetchFn, url);

			if (bytes !== null) sizes.set(url, bytes);
		})
	);

	if (sizes.size === 0) {
		return documents;
	}

	return documents.map((doc) => {
		const url = allowedDocUrl(doc?.url);
		const bytes = url ? sizes.get(url) : undefined;

		return bytes === undefined ? doc : { ...doc, size: bytes };
	});
}
