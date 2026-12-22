<script>
	import DocCard from '#lib/components/DocCard.svelte';
	import DocPanel from '#lib/components/DocPanel.svelte';
	import { documentView, kindIcon } from '#lib/documents.js';

	/** @type {{ documents?: any[] }} */
	let { documents = [] } = $props();

	/** @type {string | null} */
	let selectedSlug = $state(null);

	// A nagy fájlokat csak kattintásra töltjük be: így a kezdeti oldal gyors marad,
	// és a beágyazott nézegető nem tolja el a layoutot (CLS).
	let embedRequested = $state(false);

	/** A típuslogika dokumentumonként egyszer fut le, nem kártyánként újra. */
	const rows = $derived(documents.map(documentView));

	const selected = $derived(rows.find((row) => row.doc.slug === selectedSlug) ?? rows[0] ?? null);

	/** @param {any} doc */
	function select(doc) {
		selectedSlug = doc.slug;
		embedRequested = false;
	}
</script>

{#if documents.length > 0}
	<div class="viewer-grid">
		<!-- DOKUMENTUMLISTA -->
		<section>
			<h2 class="viewer-heading">Elérhető tananyagok ({documents.length})</h2>

			<ul class="doc-list">
				{#each rows as row (row.doc.slug)}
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
					{#if selected && selected.info.kind === 'pdf' && embedRequested}
						<iframe
							src={selected.doc.url}
							title={selected.doc.title}
							class="h-full w-full border-none"
						></iframe>
					{:else if selected && selected.info.kind === 'pdf'}
						<DocPanel
							icon="📄"
							title={selected.doc.title}
							text="A nézegető kattintásra tölti be a PDF-et, így az oldal azonnal használható marad."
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
