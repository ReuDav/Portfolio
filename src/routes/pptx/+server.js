import { error } from '@sveltejs/kit';
import { API_BASE } from '#lib/api.js';

/**
 * A PPTX-nézegető böngészőből olvassa a fájlt, de az API nem ad CORS fejlécet.
 * Ez a végpont a saját domainünkön keresztül adja tovább ugyanazt a fájlt.
 * Csak az API-ról származó PPTX kérhető le, így nem nyílt proxy.
 */
const ALLOWED_HOSTS = new Set([new URL(API_BASE).host, 'api.legyelinformatikus.hu']);
const PPTX_PATH = /^\/static\/docs\/.+\.pptx$/i;
const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

export async function GET({ url, fetch }) {
	/** @type {URL} */
	let target;

	try {
		target = new URL(url.searchParams.get('url') ?? '');
	} catch {
		error(400, 'Hibás fájlhivatkozás');
	}

	if (!ALLOWED_HOSTS.has(target.host) || !PPTX_PATH.test(target.pathname)) {
		error(400, 'Hibás fájlhivatkozás');
	}

	const response = await fetch(target.href).catch(() => null);

	if (!response?.ok || !response.body) {
		error(502, 'A fájl jelenleg nem érhető el');
	}

	return new Response(response.body, {
		headers: {
			'content-type': PPTX_MIME,
			// A fájl ritkán változik: a böngésző és a Vercel CDN is tárolhatja.
			'cache-control': 'public, max-age=3600, s-maxage=2592000'
		}
	});
}
