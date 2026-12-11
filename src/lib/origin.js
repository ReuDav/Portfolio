/**
 * A nyilvános oldal originje. A canonical/OG URL-eket és a sitemapet ebből
 * képezzük, ha a kérés Host fejléce nem ismert hosztot tartalmaz.
 * A kanonikus hoszt a www: a csúcsdomain a Vercelen 308-cal ide irányít.
 */
export const SITE_ORIGIN = 'https://www.legyelinformatikus.hu';

/** @type {string[]} */
const KNOWN_HOSTS = ['legyelinformatikus.hu', 'www.legyelinformatikus.hu'];

/**
 * Ismert hoszt-e? Elfogadjuk a saját domaineket, a Vercel preview domaineket
 * (`*.vercel.app`) és a helyi fejlesztést (localhost / 127.0.0.1).
 *
 * @param {string} hostname
 * @returns {boolean}
 */
function isKnownHost(hostname) {
	const host = hostname.toLowerCase();

	if (KNOWN_HOSTS.includes(host)) {
		return true;
	}

	if (host.endsWith('.vercel.app')) {
		return true;
	}

	return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

/**
 * A kérés URL-jéből biztonságos origin: ismeretlen Host fejléc esetén
 * (pl. idegen domain az építésre mutatva) a kanonikus oldal originjét adja,
 * így nem kerül támadó által megadott hoszt a HTML-be vagy a sitemapbe.
 *
 * @param {{ hostname: string, origin: string }} url
 * @returns {string}
 */
export function siteOrigin(url) {
	if (!isKnownHost(url.hostname)) {
		return SITE_ORIGIN;
	}

	// A csúcsdomain 308-cal a www-re irányít, ezért a canonical és a sitemap
	// mindig a www alakot használja, hogy ne legyen átirányítás-lánc.
	if (url.hostname.toLowerCase() === 'legyelinformatikus.hu') {
		return SITE_ORIGIN;
	}

	return url.origin;
}
