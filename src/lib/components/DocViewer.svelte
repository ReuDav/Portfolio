<script>
	import DocCard from '#lib/components/DocCard.svelte';
	import DocPanel from '#lib/components/DocPanel.svelte';
	import PptxViewer from '#lib/components/PptxViewer.svelte';
	import { documentView, kindIcon } from '#lib/documents.js';

	/** @type {{ documents?: any[] }} */
	let { documents = [] } = $props();

	/** @type {string | null} */
	let selectedSlug = $state(null);

	/** @type {'all' | 'pdf' | 'ppt'} */
	let filter = $state('all');

	// A nagy fájlokat csak kattintásra töltjük be: így a kezdeti oldal gyors marad,
	// és a beágyazott nézegető nem tolja el a layoutot (CLS).
	let embedRequested = $state(false);

	/** A típuslogika dokumentumonként egyszer fut le, nem kártyánként újra. */
	const rows = $derived(documents.map(documentView));

	const counts = $derived({
		all: rows.length,
		pdf: rows.filter((row) => row.info.kind === 'pdf').length,
		ppt: rows.filter((row) => row.info.kind === 'ppt').length
	});

	const filteredRows = $derived(
		filter === 'all' ? rows : rows.filter((row) => row.info.kind === filter)
	);

	const selected = $derived(
		filteredRows.find((row) => row.doc.slug === selectedSlug) ?? filteredRows[0] ?? null
	);

	// PDF-et a böngésző, PPTX-et a saját nézegető mutatja. A régi .ppt kimarad.
	const canEmbed = $derived(
		selected !== null && (selected.info.kind === 'pdf' || selected.info.label === 'PPTX')
	);

	const FILTERS = /** @type {const} */ ([
		{ value: 'all', label: 'Mind' },
		{ value: 'pdf', label: 'PDF' },
		{ value: 'ppt', label: 'PPTX' }
	]);

	/** @param {any} doc */
	function select(doc) {
		selectedSlug = doc.slug;
		embedRequested = false;
	}

	/** @param {'all' | 'pdf' | 'ppt'} next */
	function setFilter(next) {
		if (filter === next) return;
		filter = next;
		// Az új szűrt lista első anyaga legyen megnyitva.
		selectedSlug = null;
		embedRequested = false;
	}
</script>

{#if documents.length > 0}
	<div class="viewer-grid">
		<!-- DOKUMENTUMLISTA -->
		<section>
			<h2 class="viewer-heading">Elérhető tananyagok ({filteredRows.length})</h2>

			<!-- A szűrő csak akkor jelenik meg, ha PDF és PowerPoint is van. -->
			{#if counts.pdf > 0 && counts.ppt > 0}
				<div class="doc-filter" role="group" aria-label="Szűrés fájltípus szerint">
					{#each FILTERS as item (item.value)}
						<button
							type="button"
							class="doc-filter-btn"
							aria-pressed={filter === item.value}
							onclick={() => setFilter(item.value)}
						>
							{item.label}
							<span class="doc-filter-count">{counts[item.value]}</span>
						</button>
					{/each}
				</div>
			{/if}

			<ul class="doc-list">
				{#each filteredRows as row (row.doc.slug)}
					<DocCard
						doc={row.doc}
						info={row.info}
						size={row.size}
						isSelected={selected?.doc.slug === row.doc.slug}
						onSelect={select}
					/>
				{/each}
			</ul>
		</section>

		<!-- NÉZŐKE -->
		<section class="viewer-sticky">
			<div class="viewer">
				<div class="viewer-bar">
					<p class="viewer-bar-title">
						Megnyitva: <strong>{selected?.doc.title}</strong>
					</p>

					{#if selected?.doc.url}
						<a
							href={selected.doc.url}
							target="_blank"
							rel="noopener noreferrer"
							class="viewer-link"
						>
							Új lapon ↗
						</a>
					{/if}
				</div>

				<div class="viewer-stage">
					{#if selected && canEmbed && embedRequested}
						{#if selected.info.kind === 'pdf'}
							<iframe
								src={selected.doc.url}
								title={selected.doc.title}
								class="h-full w-full border-none"
							></iframe>
						{:else}
							<PptxViewer url={selected.doc.url} />
						{/if}
					{:else if selected && canEmbed}
						<DocPanel
							icon={kindIcon(selected.info.kind)}
							title={selected.doc.title}
							text="A nézegető kattintásra tölti be a fájlt, így az oldal azonnal használható marad."
						>
							<button
								type="button"
								onclick={() => (embedRequested = true)}
								class="btn-accent"
							>
								▶ Megnyitás a nézegetőben
							</button>
							<a
								href={selected.doc.url}
								target="_blank"
								rel="noopener noreferrer"
								class="viewer-link"
							>
								Megnyitás új lapon ↗
							</a>
						</DocPanel>
					{:else if selected}
						<DocPanel
							icon={kindIcon(selected.info.kind)}
							title={selected.info.title}
							text={`Ezt a fájltípusot (${selected.info.label}) a böngésző nem tudja megjeleníteni. Töltsd le, és nyisd meg a saját programjával.`}
							meta={selected.doc.fileName
								? `${selected.doc.fileName}${selected.size ? ` · ${selected.size}` : ''}`
								: ''}
						>
							<a
								href={selected.doc.url}
								download={selected.doc.fileName}
								class="btn-accent"
							>
								⬇ {selected.info.label} letöltése
							</a>
						</DocPanel>
					{/if}
				</div>
			</div>
		</section>
	</div>
{/if}
