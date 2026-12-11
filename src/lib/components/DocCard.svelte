<script>
	/**
	 * Egy dokumentum a bal oldali listában: jelvény, cím, felirat, műveletek.
	 * @type {{
	 *   doc: any,
	 *   info: { label: string, title: string, badgeClass: string },
	 *   size: string,
	 *   isSelected: boolean,
	 *   onSelect: (doc: any) => void
	 * }}
	 */
	let { doc, info, size, isSelected, onSelect } = $props();
</script>

<li
	class="min-w-0 rounded-xl border p-4 transition-all [contain-intrinsic-size:auto_170px] [content-visibility:auto] sm:p-5 {isSelected
		? 'border-slate-500 bg-slate-800/90 ring-1 ring-slate-500'
		: 'border-slate-700 bg-slate-800 hover:border-slate-600'}"
>
	<div class="flex flex-wrap items-center gap-2">
		<span class="shrink-0 rounded px-2 py-0.5 text-[0.65rem] font-bold text-white {info.badgeClass}">
			{info.label}
		</span>
		<h3 class="min-w-0 flex-1 text-sm font-medium leading-snug text-slate-100 break-words sm:text-base">
			{doc.title}
		</h3>
	</div>

	{#if doc.subtitle}
		<p class="mt-1.5 text-xs leading-relaxed text-slate-400">{doc.subtitle}</p>
	{/if}

	<p class="mt-1 text-[0.75rem] text-slate-400">
		{info.title}{size ? ` · ${size}` : ''}
	</p>

	<div class="mt-3 flex flex-col gap-2 border-t border-slate-700/60 pt-3 sm:flex-row">
		<button
			type="button"
			onclick={() => onSelect(doc)}
			class="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-600"
		>
			{isSelected ? '✓ Kiválasztva' : 'Kiválasztás'}
		</button>

		<a
			href={doc.url}
			download={doc.fileName}
			class="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-slate-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-500"
		>
			<span aria-hidden="true">⬇</span> Letöltés ({info.label})
		</a>
	</div>
</li>
