import { error } from '@sveltejs/kit';
import { fetchClass } from '#lib/api.js';
import { isClassSlug } from '#lib/classes.js';

export async function load({ fetch, params }) {
	if (!isClassSlug(params.class)) {
		error(404, 'Ismeretlen évfolyam');
	}

	const classData = await fetchClass(fetch, params.class);

	if (!classData) {
		error(404, 'Az évfolyam tananyagai nem érhetők el');
	}

	const subjects = /** @type {any[]} */ (classData.subjects ?? []);
	const subject = subjects.find((item) => item.slug === params.subject);

	if (!subject) {
		error(404, 'Ismeretlen tantárgy');
	}

	return { classData, subject };
}
