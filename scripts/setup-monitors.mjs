#!/usr/bin/env node
/**
 * Better Stack uptime monitorok létrehozása a két éles végpontra.
 *
 * Használat:
 *   BETTER_STACK_API_TOKEN=... node scripts/setup-monitors.mjs
 *   BETTER_STACK_API_TOKEN=... node scripts/setup-monitors.mjs --dry-run
 *
 * A szkript idempotens: a már létező (azonos URL-re mutató) monitort kihagyja.
 * Token: Better Stack → Settings → API tokens → Uptime API tokens.
 */

const API = 'https://uptime.betterstack.com/api/v2/monitors';
const CHECK_FREQUENCY = 180; // másodperc – az ingyenes csomag 3 perces minimuma

/** @type {{ url: string, name: string, monitor_type: string, required_keyword?: string }[]} */
const MONITORS = [
	{
		url: 'https://legyelinformatikus.hu/',
		name: 'Legyél Informatikus – frontend (Vercel)',
		monitor_type: 'keyword',
		// Ha a Vercel egy üres vagy hibaoldalt ad, a kulcsszó hiányzik → riasztás.
		required_keyword: 'Legyél Informatikus'
	},
	{
		url: 'https://api.legyelinformatikus.hu/api/class?class=9',
		name: 'Legyél Informatikus – API (/api/class?class=9)',
		monitor_type: 'keyword',
		// 503 (DB-kiesés) esetén nincs benne adat → riasztás.
		required_keyword: '"slug": "9"'
	}
];

const token = (process.env.BETTER_STACK_API_TOKEN ?? '').trim();
const dryRun = process.argv.includes('--dry-run');

// `--dry-run` tokennel is csak előnézet, token nélkül pedig épp azt mutatja meg,
// mit hozna létre – ezért ilyenkor nem kell titok a futtatáshoz.
if (!token && !dryRun) {
	console.error('Hiányzó BETTER_STACK_API_TOKEN környezeti változó.');
	process.exit(1);
}

/** @param {string} path */
async function api(path = '') {
	const response = await fetch(`${API}${path}`, {
		headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
	});

	if (!response.ok) {
		throw new Error(`GET ${path || '/'} → ${response.status} ${await response.text()}`);
	}

	return response.json();
}

/** Az összes monitor URL-je (paginálva, max 5 oldal). */
async function existingUrls() {
	/** @type {Set<string>} */
	const urls = new Set();
	let next = '';

	for (let page = 0; page < 5; page += 1) {
		const data = await api(next);
		for (const item of data.data ?? []) {
			const url = item?.attributes?.url;
			if (typeof url === 'string') {
				urls.add(url.replace(/\/$/, ''));
			}
		}

		const cursor = data.pagination?.next;
		if (!cursor) break;
		next = String(cursor).replace(API, '');
	}

	return urls;
}

async function main() {
	if (!token) {
		console.log('(nincs token: csak előnézet, a meglévő monitorokat nem tudom kihagyni)\n');
	}

	const existing = token ? await existingUrls() : new Set();

	for (const monitor of MONITORS) {
		if (existing.has(monitor.url.replace(/\/$/, ''))) {
			console.log(`= már létezik: ${monitor.name}`);
			continue;
		}

		const body = {
			url: monitor.url,
			pronounceable_name: monitor.name,
			monitor_type: monitor.monitor_type,
			check_frequency: CHECK_FREQUENCY,
			email: true,
			...(monitor.required_keyword ? { required_keyword: monitor.required_keyword } : {})
		};

		if (dryRun) {
			console.log(`+ létrehoznám: ${monitor.name}  ${JSON.stringify(body)}`);
			continue;
		}

		const response = await fetch(API, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
				Accept: 'application/json'
			},
			body: JSON.stringify(body)
		});

		if (!response.ok) {
			console.error(`! hiba: ${monitor.name} → ${response.status} ${await response.text()}`);
			process.exitCode = 1;
			continue;
		}

		const created = await response.json();
		console.log(`+ létrehozva: ${monitor.name} (id: ${created?.data?.id ?? '?'})`);
	}
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
