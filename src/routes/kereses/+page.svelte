<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import MarkedText from '#lib/components/MarkedText.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { CLASSES } from '#lib/classes.js';
	import { searchDocuments } from '#lib/search.js';

	/** @type {{ data: { index: any[], query: string } }} */
	let { data } = $props();

	const index = $derived(Array.isArray(data.index) ? data.index : []);
	const total = $derived(index.length);

	// svelte-ignore state_referenced_locally (a ?q= csak a kezdőértéket adja)
	let query = $state(data.query);
	/** @type {HTMLInputElement | undefined} */
	let input = $state();

	const trimmed = $derived(query.trim());
	const result = $derived(searchDocuments(index, query));
	const items = $derived(result ? result.items : []);
	const tokens = $derived(result ? result.rawTokens : []);

	const statusText = $derived(
		trimmed.length === 0
			? `${total} anyag érhető el.`
			: items.length === 0
				? `Nincs találat: „${trimmed}”.`
				: `${items.length} találat: „${trimmed}”.`
	);

	const CHIPS = ['Python', 'Flexbox', 'HTML', '9. évfolyam', '10. évfolyam'];

	// A keresőszó a ?q= paraméterben marad, így a találat linkje megosztható.
	$effect(() => {
		const q = trimmed;
		const url = new URL(window.location.href);
		const current = url.searchParams.get('q') ?? '';

		if (q === current) return;

		if (q) {
			url.searchParams.set('q', q);
		} else {
			url.searchParams.delete('q');
		}

		goto(url, { state: page.state, shallow: true, replace: true, reset: false });
	});

	function reset() {
		query = '';
		input?.focus();
	}

	/** @param {string} value */
	function applyChip(value) {
		query = value;
		input?.focus();
	}
</script>

<Seo
	title="Keresés a tananyagok között"
	description="Keress a tananyagok között cím, tantárgy vagy évfolyam szerint. A találatok azonnal megjelennek."
/>

<div class="page page--search">
	<header class="search-head">
		<a href="/" class="crumb">
			<span aria-hidden="true">←</span> Kezdőlap
		</a>

		<PageHeader
			title="Keresés a tananyagok között"
			subtitle="Keress cím, tantárgy vagy évfolyam szerint. A találatok azonnal megjelennek, ahogy írsz."
		/>
	</header>

	<form class="gsearch" role="search" onsubmit={(event) => event.preventDefault()}>
		<div class="gfield">
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<circle cx="11" cy="11" r="7" />
				<path d="m20 20-3.5-3.5" />
			</svg>

			<label class="sr-only" for="gq">Keresőszó</label>
			<input
				id="gq"
				name="q"
				type="search"
				class="gsearch-input"
				placeholder="Cím, tantárgy vagy évfolyam (pl. „python”, „flexbox”, „9. évfolyam”)"
				autocomplete="off"
				spellcheck="false"
				aria-describedby="gstatus"
				bind:this={input}
				bind:value={query}
			/>

			{#if trimmed.length > 0}
				<button class="gclear" type="button" aria-label="Keresés törlése" onclick={reset}>✕</button>
			{/if}
		</div>

		<div class="gchips" role="group" aria-label="Példa keresések">
			<span class="gchips-label">Példa:</span>
			{#each CHIPS as chip (chip)}
				<button class="gchip" type="button" onclick={() => applyChip(chip)}>{chip}</button>
			{/each}
		</div>
	</form>

	<p class="gstatus" id="gstatus" role="status" aria-live="polite">{statusText}</p>

	{#if trimmed.length === 0}
		<section class="gintro" aria-label="Hogyan keress">
			<p>
				<strong>Írd be a keresőszót, a lista azonnal frissül.</strong> Nem kell Entert nyomni.
			</p>
			<ul>
				<li><strong>Cím:</strong> „flexbox” → a Flexbox és Grid anyagok.</li>
				<li><strong>Tantárgy:</strong> „programozás” → a Programozás tantárgy anyagai.</li>
				<li><strong>Évfolyam:</strong> „10. évfolyam” vagy „10” → az évfolyam anyagai.</li>
				<li>
					<strong>Ékezet nélkül is működik:</strong> az „urlap” megtalálja az „Űrlapok” anyagot.
				</li>
				<li><strong>Több szó:</strong> „python 10” → Python anyagok a 10. évfolyamon.</li>
			</ul>
		</section>
	{:else if items.length === 0}
		<section class="gempty" aria-label="Nincs találat">
			<span class="gempty-icon" aria-hidden="true">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
				>
					<circle cx="11" cy="11" r="7" />
					<path d="m20 20-3.5-3.5" />
				</svg>
			</span>

			<h2 class="gempty-title">Nincs találat</h2>

			<p>
				Nincs olyan anyag, amelynek címében, tantárgyában vagy évfolyamában szerepelne:
				<strong>{trimmed}</strong>.
			</p>
			<p>Próbáld rövidebben, ékezet nélkül, vagy nézz körül egy évfolyamon:</p>

			<div class="picks-row">
				{#each CLASSES as item (item.slug)}
					<a class="pick-link" href={`/${item.slug}`}>{item.name}</a>
				{/each}
			</div>

			<button class="btn-ghost" type="button" onclick={reset}>Keresés törlése</button>
		</section>
	{:else}
		<ul class="glist" aria-label="Találatok">
			{#each items as item (item.path + '|' + item.title + '|' + item.fileName)}
				<li class="gres">
					<div class="gres-main">
						<div class="doc-head">
							<span class="doc-kind doc-kind-{item.kind}">{item.label}</span>
							<h2 class="gres-title">
								<a href={item.path}><MarkedText text={item.title} {tokens} /></a>
							</h2>
						</div>

						<p class="gres-where">
							<MarkedText text={`${item.subject} · ${item.grade}`} {tokens} />
						</p>

						<p class="doc-meta">
							{item.typeLabel}{item.sizeLabel ? ` · ${item.sizeLabel}` : ''}
						</p>
					</div>

					{#if item.url}
						<a
							class="doc-download gres-dl"
							href={item.url}
							download={item.fileName || undefined}
							aria-label={`Letöltés: ${item.title} (${item.label})`}
						>
							<span aria-hidden="true">⬇</span> Letöltés ({item.label})
						</a>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
