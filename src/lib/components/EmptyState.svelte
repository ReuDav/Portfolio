<script>
	/**
	 * Üres állapot: akkor jelenik meg, ha egy évfolyamhoz vagy tantárgyhoz
	 * még nincs megjeleníthető anyag. Egy helyen él a megjelenése, hogy az
	 * évfolyam- és a tantárgyoldal ugyanúgy nézzen ki.
	 * @type {{ text: string, title?: string, linkHref?: string, linkLabel?: string }}
	 */
	let {
		text,
		title = 'Hamarosan érkeznek a tananyagok',
		linkHref = '',
		linkLabel = ''
	} = $props();
</script>

<div
	class="mx-auto w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-10 text-center sm:py-14"
>
	<span aria-hidden="true" class="text-4xl sm:text-5xl">📚</span>

	<h2 class="mt-4 text-xl font-bold text-white sm:text-2xl">{title}</h2>

	<p class="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
		{text}
	</p>

	{#if linkHref && linkLabel}
		<a
			href={linkHref}
			class="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-600 hover:text-white"
		>
			{linkLabel}
		</a>
	{/if}
</div>
