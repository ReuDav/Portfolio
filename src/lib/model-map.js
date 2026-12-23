/**
 * Évfolyam- és tantárgy-slug -> 3D modell név.
 *
 * Ez a fájl szándékosan nem importál three.js-t: a kezdőlap és a tantárgylista
 * csak a neveket olvassa, a nehéz modellkód külön csomagban, lustán töltődik be.
 */

/** Évfolyam slug -> modell. */
/** @type {Record<string, string>} */
export const CLASS_MODELS = {
	'9': 'code',
	'10': 'python',
	'11': 'database',
	'12': 'router',
	esti: 'moon'
};

/** Tantárgy slug -> modell. */
/** @type {Record<string, string>} */
export const SUBJECT_MODELS = {
	digitalis_kultura: 'computer'
};
