<script>
	/** @type {{ classSlug?: string, subjects?: any[] }} */
	let { classSlug = '', subjects = [] } = $props();
</script>

<div class="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
	{#each subjects as subject (subject.slug)}
		{@const count = Array.isArray(subject.documents) ? subject.documents.length : 0}

		<a
			href={`/${classSlug}/${subject.slug}`}
			class="group flex min-w-0 flex-col justify-between gap-5 rounded-xl border border-slate-700 bg-slate-800 p-5 transition-all hover:border-slate-500 hover:bg-slate-800/80 hover:shadow-xl sm:p-6"
		>
			<div class="flex min-w-0 flex-col gap-3">
				<div class="flex items-start justify-between gap-3">
					<span
						aria-hidden="true"
						class="shrink-0 rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-2xl leading-none sm:text-3xl"
					>
						{subject.icon || '📘'}
					</span>

					{#if subject.tag}
						<span
							class="shrink-0 rounded-full bg-slate-700 px-2.5 py-1 text-[0.65rem] font-semibold text-slate-300"
						>
							{subject.tag}
						</span>
					{/if}
				</div>

				<h2 class="text-xl font-bold leading-snug text-white break-words sm:text-2xl">
					{subject.name}
				</h2>

				{#if subject.description}
					<p class="text-sm leading-relaxed text-slate-400">{subject.description}</p>
				{/if}
			</div>

			<div
				class="flex items-center justify-between gap-3 border-t border-slate-700/60 pt-4 text-sm font-semibold text-slate-300 transition-colors group-hover:text-white"
			>
				<span>{count > 0 ? `${count} tananyag` : 'Hamarosan'}</span>
				<span class="shrink-0 transition-transform group-hover:translate-x-1">Megnyitás →</span>
			</div>
		</a>
	{/each}
</div>
