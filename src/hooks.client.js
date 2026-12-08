/**
 * Böngészőoldali hibagyűjtés.
 *
 * - `init()`: a nem kezelt kivételek és elutasított promise-ok figyelése.
 * - `handleError()`: a navigáció/load hibái (ide fut be az API 503 is, mert a
 *   load 503-as SvelteKit-hibát dob).
 */

import { describeError, reportClientError } from '#lib/monitoring.js';

export function init() {
	window.addEventListener('error', (event) => {
		// Erőforrás-betöltési hibák (img/script) esetén nincs message.
		const target = /** @type {any} */ (event.target);

		if (!event.message && target && target !== window) {
			reportClientError({
				kind: 'resource',
				message: `Nem töltött be: ${target.tagName ?? 'ismeretlen'} ${target.src ?? target.href ?? ''}`
			});
			return;
		}

		reportClientError({
			kind: 'uncaught',
			message: `${event.message || 'ismeretlen hiba'} (${event.filename || '?'}:${event.lineno ?? 0})`
		});
	});

	window.addEventListener('unhandledrejection', (event) => {
		reportClientError({
			kind: 'unhandledrejection',
			message: describeError(event.reason)
		});
	});
}

/**
 * SvelteKit hiba-hook: minden nem kezelt load/navigációs hiba ide fut be.
 *
 * Az `event.url` a **megcélzott** oldal címe (a `handleError` a navigáció
 * betöltése közben fut le), ezért ez megy ki `url`-ként, nem a `location`.
 * A státuszt az `error`-ból vesszük: a SvelteKit 3-ban a hook bemenetének
 * `status` mezője csak fejlesztői módban, elavultként van jelen.
 *
 * @param {{ kind?: string, error?: any, event?: { url?: URL } }} input
 */
export function handleError({ kind = 'unknown', error, event }) {
	const status =
		kind === 'app' || kind === 'framework' ? Number(error?.status) || 500 : 500;

	reportClientError({
		kind: 'navigation',
		status,
		message: describeError(error),
		url: event?.url
	});
}
