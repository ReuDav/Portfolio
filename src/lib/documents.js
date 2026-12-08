/**
 * Dokumentum-típuslogika a nézegetőhöz.
 *
 * A típus a fájlnév kiterjesztéséből dől el (a DB `type` mezője csak tartalék),
 * így egy .docx/.xlsx is helyes jelölést és feliratot kap. A konstansok
 * modulszinten élnek: renderenként nem épülnek újra.
 */

/**
 * @typedef {{ label: string, kind: string, title: string, badgeClass: string }} DocType
 */

/** @type {Record<string, DocType>} */
const DOC_TYPES = {
	pdf: { label: 'PDF', kind: 'pdf', title: 'PDF-dokumentum', badgeClass: 'bg-red-700' },
	ppt: { label: 'PPT', kind: 'ppt', title: 'PowerPoint prezentáció', badgeClass: 'bg-amber-700' },
	pptx: { label: 'PPTX', kind: 'ppt', title: 'PowerPoint prezentáció', badgeClass: 'bg-amber-700' },
	doc: { label: 'DOC', kind: 'doc', title: 'Word-dokumentum', badgeClass: 'bg-blue-700' },
	docx: { label: 'DOCX', kind: 'doc', title: 'Word-dokumentum', badgeClass: 'bg-blue-700' },
	rtf: { label: 'RTF', kind: 'doc', title: 'Szöveges dokumentum', badgeClass: 'bg-blue-700' },
	xls: { label: 'XLS', kind: 'sheet', title: 'Excel-munkafüzet', badgeClass: 'bg-emerald-700' },
	xlsx: { label: 'XLSX', kind: 'sheet', title: 'Excel-munkafüzet', badgeClass: 'bg-emerald-700' },
	txt: { label: 'TXT', kind: 'text', title: 'Szöveges fájl', badgeClass: 'bg-slate-600' }
};

/**
 * A DB `type` oszlopának értékei -> a fenti típusok.
 * @type {Record<string, DocType>}
 */
const DB_TYPE_MAP = {
	PDF: DOC_TYPES.pdf,
	PPT: DOC_TYPES.ppt,
	DOC: DOC_TYPES.doc,
	XLS: DOC_TYPES.xls
};

/** @type {DocType} */
const OTHER_TYPE = { label: 'FÁJL', kind: 'other', title: 'Dokumentum', badgeClass: 'bg-slate-600' };

/** @type {Record<string, string>} */
const KIND_ICONS = {
	pdf: '📄',
	ppt: '📊',
	doc: '📝',
	sheet: '📈',
	text: '📄',
	other: '📄'
};

const FALLBACK_ICON = '📄';
const KB = 1024;
const MB = 1024 * 1024;

/**
 * A dokumentum megjelenítési adatai (jelvény, típusfelirat, szín).
 * @param {any} doc
 * @returns {DocType}
 */
export function fileInfo(doc) {
	const name = String(doc?.fileName ?? '');
	const ext = name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : '';

	if (ext && DOC_TYPES[ext]) {
		return DOC_TYPES[ext];
	}

	const dbType = String(doc?.type ?? '').toUpperCase();
	const byDbType = DB_TYPE_MAP[dbType];

	if (byDbType) {
		return byDbType;
	}

	return dbType ? { ...OTHER_TYPE, label: dbType } : OTHER_TYPE;
}

/**
 * @param {string} kind
 * @returns {string}
 */
export function kindIcon(kind) {
	return KIND_ICONS[kind] ?? FALLBACK_ICON;
}

/**
 * Emberi olvasásra szánt fájlméret (ha a DB-ben van adat).
 * @param {any} size
 * @returns {string}
 */
export function sizeLabel(size) {
	const bytes = Number(size);

	if (!Number.isFinite(bytes) || bytes <= 0) {
		return '';
	}

	if (bytes >= MB) {
		return `${(bytes / MB).toFixed(1)} MB`;
	}

	return `${Math.max(1, Math.round(bytes / KB))} KB`;
}

/**
 * Egy dokumentumból mindent kiszámol, amire a megjelenítéshez szükség van.
 * Így a komponens renderenként egyszer dolgozik, nem kártyánként újra.
 * @param {any} doc
 * @returns {{ doc: any, info: DocType, size: string }}
 */
export function documentView(doc) {
	return { doc, info: fileInfo(doc), size: sizeLabel(doc?.size) };
}
