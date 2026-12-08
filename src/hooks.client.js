/**
 * Böngészőoldali hibagyűjtés: honnan jön az esemény.
 *
 * - `init()`: nem kezelt kivételek és elutasított promise-ok.
 * - `handleError()`: a SvelteKit navigáció/load hibái (ide fut be az API 503 is,
 *   mert a load 503-as SvelteKit-hibát dob).
 *
 * A küldést a `#lib/monitoring.js` végzi, a fogadást a `/error-report` végpont.
 */

import { describeError, reportClientError } from '#lib/monitoring.js';

/** @param {URL} url */
function pathOf(url) {
	return `${url.pathname}${url.search}`;
}

export function init() {
	window.addEventListener('error', (event) => {
		reportClientError({ kind: 'uncaught', message: event.message || 'ismeretlen hiba' });
	});

	window.addEventListener('unhandledrejection', (event) => {
		reportClientError({ kind: 'unhandledrejection', message: describeError(event.reason) });
	});
}

/**
 * A SvelteKit 3 a hibát `{ kind, error, event }` alakban adja: a státusz az
 * `error`-ban van (a hook bemenetének `status` mezője csak dev módban, elavult).
 * Az `event.url` a **megcélzott** oldal, nem a hiba pillanatában látható cím.
 *
 * @param {{ kind?: string, error?: any, event?: { url?: URL } }} input
 */
export function handleError({ kind, error, event }) {
	reportClientError({
		kind: 'navigation',
		status: kind === 'app' || kind === 'framework' ? Number(error?.status) || 500 : 500,
		message: describeError(error),
		path: event?.url ? pathOf(event.url) : undefined
	});
}
