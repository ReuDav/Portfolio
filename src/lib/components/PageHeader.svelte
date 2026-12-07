<script>
	/** @type {{ badge?: string, title?: string, subtitle?: string }} */
	let { badge = '', title = '', subtitle = '' } = $props();
</script>

<header class="border-b border-slate-700 pb-5 sm:pb-6">
	{#if badge}
		<span
			class="mb-2 inline-block rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-300 sm:px-3 sm:text-xs"
		>
			{badge}
		</span>
	{/if}

	<h1 class="text-[clamp(1.5rem,3.6vw,2.75rem)] font-extrabold leading-tight text-white">
		{title}
	</h1>

	{#if subtitle}
		<p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
			{subtitle}
		</p>
	{/if}
</header>
