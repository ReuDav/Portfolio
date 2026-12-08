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
 * @param {{ error: unknown, status: number }} input
 */
export function handleError({ error, status }) {
	reportClientError({
		kind: 'navigation',
		status,
		message: describeError(error)
	});
}
