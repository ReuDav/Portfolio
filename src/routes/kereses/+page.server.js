import { error } from '@sveltejs/kit';
import { fetchClass } from '#lib/api.js';
import { CLASSES } from '#lib/classes.js';
import { fileInfo, hasStudyMaterial, safeUrl, sizeLabel } from '#lib/documents.js';
import { withDocumentSizes } from '#lib/doc-sizes.js';

/** Csak a megjeleníthető tananyagok (PDF, PowerPoint) kerülnek az indexbe. */
const SEARCH_KINDS = new Set(['pdf', 'ppt']);

/** @param {any} doc */
function isSearchable(doc) {
	return SEARCH_KINDS.has(fileInfo(doc).kind);
}

export async function load({ fetch, url }) {
	// Az öt évfolyam párhuzamosan, a fetchClass 5 perces cache-ével.
	const results = await Promise.all(
		CLASSES.map(async (item) => {
			const result = await fetchClass(fetch, item.slug);

			return { item, classData: result.ok ? result.data : null };
		})
	);

	const available = results.filter((entry) => entry.classData);

	// Ha egyik évfolyam sem érhető el, ne üres találati lista jelenjen meg.
	if (available.length === 0) {
		error(503, 'A tananyagok jelenleg nem érhetők el');
	}

	/** @type {{ doc: any, item: any, subjectName: string, path: string }[]} */
	const entries = [];

	for (const { item, classData } of available) {
		const subjects = (Array.isArray(classData.subjects) ? classData.subjects : []).filter(
			hasStudyMaterial
		);

		for (const subject of subjects) {
			const documents = Array.isArray(subject.documents) ? subject.documents : [];

			for (const doc of documents) {
				if (!isSearchable(doc)) continue;

				entries.push({
					doc,
					item,
					subjectName: subject.name,
					path: `/${item.slug}/${subject.slug}`
				});
			}
		}

		const classDocs = Array.isArray(classData.documents) ? classData.documents : [];

		for (const doc of classDocs) {
			if (!isSearchable(doc)) continue;

			entries.push({
				doc,
				item,
				subjectName: 'Osztály anyagai',
				path: `/${item.slug}`
			});
		}
	}

	// A valódi fájlméretek egyetlen HEAD-körben (a doc-sizes cache-el).
	const sized = await withDocumentSizes(
		fetch,
		entries.map((entry) => entry.doc)
	);

	const index = entries.map((entry, i) => {
		const doc = sized[i] ?? entry.doc;
		const info = fileInfo(doc);

		return {
			title: String(doc.title ?? ''),
			subject: entry.subjectName,
			grade: entry.item.name,
			kind: info.kind,
			label: info.label,
			typeLabel: info.title,
			sizeLabel: sizeLabel(doc.size),
			path: entry.path,
			url: safeUrl(doc.url),
			fileName: String(doc.fileName ?? '')
		};
	});

	return { index, query: url.searchParams.get('q') ?? '' };
}
