<script>
	/** @type {{ documents?: any[] }} */
	let { documents = [] } = $props();

	/** @type {string | null} */
	let selectedSlug = $state(null);

	// A nagy PDF-eket csak kattintásra töltjük be: így a kezdeti oldal gyors marad,
	// és a beágyazott nézegető nem tolja el a layoutot (CLS).
	let embedRequested = $state(false);

	const selected = $derived(
		documents.find((doc) => doc.slug === selectedSlug) ?? documents[0] ?? null
	);

	/**
	 * A megjelenített fájltípus rövid jelölése.
	 * @param {any} doc
	 * @returns {string}
	 */
	function fileType(doc) {
		const type = String(doc?.type ?? '').toLowerCase();
		const name = String(doc?.fileName ?? '').toLowerCase();

		if (type.includes('ppt') || name.endsWith('.pptx') || name.endsWith('.ppt')) {
			return 'PPT';
		}

		if (type.includes('doc') || name.endsWith('.docx')) {
			return 'DOC';
		}

		return 'PDF';
	}

	/**
	 * Csak a PDF jeleníthető meg beágyazva.
	 * @param {any} doc
	 * @returns {boolean}
	 */
	function isEmbeddable(doc) {
		return fileType(doc) === 'PDF';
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
				{#each documents as doc (doc.slug)}
					{@const isSelected = selected?.slug === doc.slug}

					<li
						class="min-w-0 rounded-xl border p-4 transition-all [contain-intrinsic-size:auto_170px] [content-visibility:auto] sm:p-5 {isSelected
							? 'border-slate-500 bg-slate-800/90 ring-1 ring-slate-500'
							: 'border-slate-700 bg-slate-800 hover:border-slate-600'}"
					>
						<div class="flex flex-wrap items-center gap-2">
							<span
								class="shrink-0 rounded px-2 py-0.5 text-[0.65rem] font-bold text-white {fileType(doc) ===
								'PDF'
									? 'bg-red-700'
									: 'bg-amber-700'}"
							>
								{fileType(doc)}
							</span>
							<h3 class="min-w-0 flex-1 text-sm font-medium leading-snug text-slate-100 break-words sm:text-base">
								{doc.title}
							</h3>
						</div>

						{#if doc.subtitle}
							<p class="mt-1.5 text-xs leading-relaxed text-slate-400">{doc.subtitle}</p>
						{/if}

						<div class="mt-3 flex flex-col gap-2 border-t border-slate-700/60 pt-3 sm:flex-row">
							<button
								type="button"
								onclick={() => {
									selectedSlug = doc.slug;
									embedRequested = false;
								}}
								class="flex-1 rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-600"
							>
								{isSelected ? '✓ Kiválasztva' : 'Kiválasztás'}
							</button>

							<a
								href={doc.url}
								download={doc.fileName}
								class="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-500"
							>
								<span aria-hidden="true">⬇</span> Letöltés
							</a>
						</div>
					</li>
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
						<strong class="ml-1 text-white">{selected?.title}</strong>
					</p>

					{#if selected?.url}
						<a
							href={selected.url}
							target="_blank"
							rel="noopener noreferrer"
							class="shrink-0 text-xs text-slate-400 transition-colors hover:text-white"
						>
							Új lapon ↗
						</a>
					{/if}
				</div>

				<div class="h-[min(75vh,760px)] min-h-[320px] w-full bg-slate-950">
					{#if selected && isEmbeddable(selected) && embedRequested}
						<iframe
							src={selected.url}
							title={selected.title}
							class="h-full w-full border-none"
						></iframe>
					{:else if selected && isEmbeddable(selected)}
						<div class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center sm:p-8">
							<span aria-hidden="true" class="text-4xl sm:text-5xl">📄</span>
							<h3 class="text-lg font-bold text-white sm:text-xl">{selected.title}</h3>
							<p class="max-w-sm text-sm text-slate-400">
								A nézegető kattintásra tölti be a fájlt ({(selected.fileName || '').split('.').pop()?.toUpperCase()}),
								így az oldal azonnal használható marad.
							</p>
							<button
								type="button"
								onclick={() => (embedRequested = true)}
								class="inline-block rounded-lg bg-slate-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-500"
							>
								▶ Megnyitás a nézegetőben
							</button>
							<a
								href={selected.url}
								target="_blank"
								rel="noopener noreferrer"
								class="text-xs text-slate-400 transition-colors hover:text-white"
							>
								Megnyitás új lapon ↗
							</a>
						</div>
					{:else if selected}
						<div class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center sm:p-8">
							<span aria-hidden="true" class="text-4xl sm:text-5xl">📊</span>
							<h3 class="text-lg font-bold text-white sm:text-xl">Böngészőben nem jeleníthető meg</h3>
							<p class="max-w-sm text-sm text-slate-400">
								Töltsd le a fájlt az alábbi gombbal, és nyisd meg a saját programoddal.
							</p>
							<a
								href={selected.url}
								download={selected.fileName}
								class="inline-block rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-medium text-white shadow-lg transition-colors hover:bg-amber-600"
							>
								⬇ Letöltés
							</a>
						</div>
					{/if}
				</div>
			</div>
		</section>
	</div>
{/if}
