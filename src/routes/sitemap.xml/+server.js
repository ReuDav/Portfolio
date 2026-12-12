import { CLASSES } from '#lib/classes.js';
import { fetchClass } from '#lib/api.js';
import { hasStudyMaterial } from '#lib/documents.js';
import { siteOrigin } from '#lib/origin.js';

/**
 * sitemap.xml – a kezdőlap, az évfolyamok és a tantárgyoldalak.
 *
 * A tantárgylista az API-ból jön, ugyanazzal az 5 perces memória-cache-eléssel,
 * amit a `fetchClass` használ; a választ is ennyi ideig adjuk ki (a HTML-oldalak
 * edge-cache-e ugyanígy 300 másodperc).
 */
const CACHE_SECONDS = 300;

/**
 * @param {string} value
 * @returns {string}
 */
function xmlEscape(value) {
	return value
		// XML 1.0-ben tiltott vezérlőkarakterek kiszűrése.
		.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

/**
 * @typedef {{ loc: string, priority: string }} SitemapEntry
 */

/** @type {import('./$types').RequestHandler} */
export async function GET({ fetch, url }) {
	const origin = siteOrigin(url);

	/** @type {SitemapEntry[]} */
	const entries = [{ loc: `${origin}/`, priority: '1.0' }];

	// Az évfolyamok párhuzamosan kérhetők le; ha az API kiesik, a tantárgyak
	// kimaradnak, de a sitemap az évfolyamokkal akkor is használható marad.
	const classes = await Promise.all(
		CLASSES.map(async (item) => {
			const result = await fetchClass(fetch, item.slug);

			return { item, classData: result.ok ? result.data : null };
		})
	);

	for (const { item, classData } of classes) {
		entries.push({ loc: `${origin}/${item.slug}`, priority: '0.8' });

		// Csak azokra a tantárgyakra mutatunk, amelyeknek van PDF vagy PowerPoint
		// fájlja: a kártya is csak ezeket listázza, az üres oldal vékony tartalom.
		const subjects = (Array.isArray(classData?.subjects) ? classData.subjects : []).filter(
			hasStudyMaterial
		);

		for (const subject of subjects) {
			if (!subject?.slug) {
				continue;
			}

			entries.push({ loc: `${origin}/${item.slug}/${subject.slug}`, priority: '0.6' });
		}
	}

	const body =
		'<?xml version="1.0" encoding="UTF-8"?>\n' +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		entries
			.map(
				(entry) =>
					`\t<url>\n\t\t<loc>${xmlEscape(entry.loc)}</loc>\n\t\t<priority>${entry.priority}</priority>\n\t</url>`
			)
			.join('\n') +
		'\n</urlset>\n';

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600`
		}
	});
}
