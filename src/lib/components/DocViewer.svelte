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

{#if documents.length === 0}
	<div class="rounded-xl border border-slate-700 bg-slate-800/60 p-6 text-center text-slate-400 sm:p-8">
		Hamarosan érkeznek a tananyagok…
	</div>
{:else}
	<div class="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start">
		<!-- DOKUMENTUMLISTA -->
		<section class="min-w-0 lg:col-span-5">
			<h2 class="mb-3 text-base font-semibold text-slate-200 sm:text-lg">
				Elérhető tananyagok ({documents.length})
			</h2>

			<ul class="flex flex-col gap-3">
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
		<section class="min-w-0 lg:col-span-7 lg:sticky lg:top-20">
			<div class="overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-2xl">
				<div
					class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-slate-900/80 px-3 py-2.5 text-xs sm:text-sm"
				>
					<p class="min-w-0 truncate text-slate-300">
						<span class="text-slate-400">Megnyitva:</span>
						<strong class="ml-1 text-white">{selected?.doc.title}</strong>
					</p>

					{#if selected?.doc.url}
						<a
							href={selected.doc.url}
							target="_blank"
							rel="noopener noreferrer"
							class="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs text-slate-400 transition-colors hover:text-white"
						>
							Új lapon ↗
						</a>
					{/if}
				</div>

				<div
					class="h-[min(65vh,760px)] min-h-[300px] w-full bg-slate-950 sm:h-[min(75vh,760px)] sm:min-h-[320px]"
				>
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
								class="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-500"
							>
								▶ Megnyitás a nézegetőben
							</button>
							<a
								href={selected.doc.url}
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex min-h-11 items-center text-xs text-slate-400 transition-colors hover:text-white"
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
								class="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-500"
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
