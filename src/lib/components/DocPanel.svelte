<script>
	/**
	 * A nézegető középső, kitöltő panelje: ikon, cím, magyarázat, opcionális
	 * fájlnév/méret sor és a hívó által adott műveletek (gomb, link).
	 * @type {{
	 *   icon: string,
	 *   title: string,
	 *   text: string,
	 *   meta?: string,
	 *   children?: import('svelte').Snippet
	 * }}
	 */
	let { icon, title, text, meta = '', children } = $props();
</script>

<div class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center sm:p-8">
	<span aria-hidden="true" class="text-4xl sm:text-5xl">{icon}</span>
	<h3 class="text-lg font-bold text-white sm:text-xl">{title}</h3>
	<p class="max-w-sm text-sm text-slate-400">{text}</p>
	{#if meta}
		<p class="text-xs text-slate-500">{meta}</p>
	{/if}
	{@render children?.()}
</div>
