/**
 * Keresés a tananyagok között: cím, tantárgy és évfolyam szerint.
 *
 * Az indexet a /kereses szerveroldala építi (a fetchClass cache-elt adataiból
 * és a valódi fájlméretekből), a keresés viszont itt él: ugyanez a logika fut
 * a szerveren (SSR, megosztható ?q= link) és a böngészőben (gépelés közben).
 */

/**
 * Az évfolyamok sorrendje azonos pontszám esetén.
 * @type {Record<string, number>}
 */
const GRADE_ORDER = {
	'9. évfolyam': 1,
	'10. évfolyam': 2,
	'11. évfolyam': 3,
	'12. évfolyam': 4,
	'Esti képzés': 5
};

/**
 * Kisbetű, ékezet nélkül: „Űrlapok” -> „urlapok”.
 * @param {any} value
 * @returns {string}
 */
export function normalizeSearch(value) {
	return String(value ?? '')
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');
}

/**
 * Egy szöveg darabokra bontva, a találó részek megjelölve.
 * Csak akkor jelöl, ha az ékezet nélküli szöveg ugyanolyan hosszú, mint az
 * eredeti: különben az indexek elcsúsznának.
 *
 * @param {string} text
 * @param {string[]} rawTokens
 * @returns {{ text: string, mark: boolean }[]}
 */
export function markedSegments(text, rawTokens) {
	const source = String(text ?? '');
	/** @type {{ text: string, mark: boolean }[]} */
	const whole = [{ text: source, mark: false }];

	if (!Array.isArray(rawTokens) || rawTokens.length === 0) {
		return whole;
	}

	const normText = normalizeSearch(source);

	if (normText.length !== source.length) {
		return whole;
	}

	/** @type {[number, number][]} */
	const ranges = [];

	for (const rawToken of rawTokens) {
		const token = normalizeSearch(rawToken);

		if (!token) continue;

		let from = 0;
		let index = normText.indexOf(token, from);

		while (index !== -1) {
			ranges.push([index, index + token.length]);
			from = index + token.length;
			index = normText.indexOf(token, from);
		}
	}

	if (ranges.length === 0) {
		return whole;
	}

	ranges.sort((a, b) => a[0] - b[0]);

	/** @type {[number, number][]} */
	const merged = [];

	for (const range of ranges) {
		const last = merged[merged.length - 1];

		if (last && range[0] <= last[1]) {
			last[1] = Math.max(last[1], range[1]);
		} else {
			merged.push([range[0], range[1]]);
		}
	}

	/** @type {{ text: string, mark: boolean }[]} */
	const segments = [];
	let pos = 0;

	for (const [start, end] of merged) {
		if (start > pos) {
			segments.push({ text: source.slice(pos, start), mark: false });
		}

		segments.push({ text: source.slice(start, end), mark: true });
		pos = end;
	}

	if (pos < source.length) {
		segments.push({ text: source.slice(pos), mark: false });
	}

	return segments;
}

/**
 * Találatok keresése. Üres keresésre null (ilyenkor a bevezető látszik).
 *
 * Minden szónak legalább az egyik mezőben benne kell lennie. Pontozás:
 * cím (4, szó elején +2, teljes egyezés +6) > tantárgy (2) > évfolyam (1).
 * Azonos pontnál az évfolyam, majd a cím betűrendje dönt.
 *
 * @param {any[]} index
 * @param {string} raw
 * @returns {{ items: any[], rawTokens: string[] } | null}
 */
export function searchDocuments(index, raw) {
	const text = String(raw ?? '').trim();

	if (!text) {
		return null;
	}

	const rawTokens = text.split(/\s+/).filter(Boolean);
	const tokens = normalizeSearch(text).split(/\s+/).filter(Boolean);

	if (tokens.length === 0) {
		return null;
	}

	const full = tokens.join(' ');
	const entries = (Array.isArray(index) ? index : []).map((item) => ({
		item,
		title: normalizeSearch(item.title),
		subject: normalizeSearch(item.subject),
		grade: normalizeSearch(item.grade)
	}));

	/** @type {{ item: any, score: number }[]} */
	const found = [];

	for (const entry of entries) {
		let score = 0;
		let matchesAll = true;

		for (const token of tokens) {
			let hit = 0;
			const titleIndex = entry.title.indexOf(token);

			if (titleIndex !== -1) {
				hit += 4 + (titleIndex === 0 ? 2 : 0);
			}

			if (entry.subject.indexOf(token) !== -1) {
				hit += 2;
			}

			if (entry.grade.indexOf(token) !== -1) {
				hit += 1;
			}

			if (hit === 0) {
				matchesAll = false;
				break;
			}

			score += hit;
		}

		if (!matchesAll) continue;

		if (entry.title.indexOf(full) !== -1) {
			score += 6;
		}

		found.push({ item: entry.item, score });
	}

	found.sort(
		(a, b) =>
			b.score - a.score ||
			(GRADE_ORDER[a.item.grade] ?? 9) - (GRADE_ORDER[b.item.grade] ?? 9) ||
			a.item.title.localeCompare(b.item.title, 'hu')
	);

	return { items: found.map((entry) => entry.item), rawTokens };
}
