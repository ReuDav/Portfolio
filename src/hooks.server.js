/**
 * Biztonsági fejlécek minden válaszra, és a HTML oldalak Vercel edge
 * gyorsítótárazása. A cache a tartalomtól függ, a biztonsági fejlécektől nem.
 */

/** @type {Record<string, string>} */
const SECURITY_HEADERS = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'SAMEORIGIN',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
	'Cross-Origin-Opener-Policy': 'same-origin'
};

export async function handle({ event, resolve }) {
	const response = await resolve(event);

	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		response.headers.set(name, value);
	}

	// HSTS csak HTTPS-en: HTTP-n a böngésző figyelmen kívül hagyja, és a helyi
	// fejlesztést sem zavarja.
	if (event.url.protocol === 'https:') {
		response.headers.set(
			'Strict-Transport-Security',
			'max-age=31536000; includeSubDomains'
		);
	}

	const contentType = response.headers.get('content-type') ?? '';

	if (response.status === 200 && contentType.includes('text/html')) {
		response.headers.set(
			'Cache-Control',
			'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
		);
	}

	return response;
}
