import { error } from '@sveltejs/kit';
import { fetchClass } from '#lib/api.js';
import { isClassSlug } from '#lib/classes.js';

export async function load({ fetch, params }) {
	// Teljesen ismeretlen cím: nincs részlet, mert nem tudjuk, mit keresett.
	if (!isClassSlug(params.class)) {
		error(404, { message: 'Az oldal nem található' });
	}

	const result = await fetchClass(fetch, params.class);

	if (!result.ok) {
		if (result.status === 404) {
			error(404, { message: 'Az oldal nem található', detail: 'Az évfolyam nem található' });
		}

		error(503, { message: 'A tananyagok jelenleg nem érhetők el' });
	}

	const classData = result.data;
	const subjects = /** @type {any[]} */ (classData.subjects ?? []);
	const subject = subjects.find((item) => item.slug === params.subject);

	if (!subject) {
		error(404, { message: 'Az oldal nem található', detail: 'Ismeretlen tantárgy' });
	}

	return { classData, subject };
}
