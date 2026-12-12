/**
 * Az oldalon elérhető évfolyamok. Ezeket fogadja el a PHP API is
 * (/api/class?class=...), ezért a két lista legyen egyező.
 */
export const CLASSES = [
	{ slug: '9', name: '9. évfolyam' },
	{ slug: '10', name: '10. évfolyam' },
	{ slug: '11', name: '11. évfolyam' },
	{ slug: '12', name: '12. évfolyam' },
	{ slug: 'esti', name: 'Esti képzés' }
];

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isClassSlug(value) {
	return CLASSES.some((item) => item.slug === value);
}

/**
 * @param {string} value
 	 * @returns {{ slug: string, name: string } | null}
 */
export function classBySlug(value) {
	return CLASSES.find((item) => item.slug === value) ?? null;
}
