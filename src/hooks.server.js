/**
 * A HTML oldalak kerüljenek a Vercel edge gyorsítótárába, hogy a válasz ne
 * függjön minden kérésnél a PHP API válaszidejétől. A tartalom legfeljebb
 * néhány percet késhet, közben a háttérben frissül.
 */
export async function handle({ event, resolve }) {
	const response = await resolve(event);
	const contentType = response.headers.get('content-type') ?? '';

	if (response.status === 200 && contentType.includes('text/html')) {
		response.headers.set(
			'Cache-Control',
			'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
		);
	}

	return response;
}
