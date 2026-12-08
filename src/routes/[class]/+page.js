import { error } from '@sveltejs/kit';
import { fetchClass } from '#lib/api.js';
import { isClassSlug } from '#lib/classes.js';

export async function load({ fetch, params }) {
	if (!isClassSlug(params.class)) {
		error(404, 'Ismeretlen évfolyam');
	}

	const result = await fetchClass(fetch, params.class);

	if (!result.ok) {
		error(
			result.status,
			result.status === 404
				? 'Az évfolyam nem található'
				: 'A tananyagok jelenleg nem érhetők el, kérjük próbáld újra később'
		);
	}

	return { classData: result.data };
}
