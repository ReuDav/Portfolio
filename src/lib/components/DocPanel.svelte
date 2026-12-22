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

<div class="viewer-panel">
	<span aria-hidden="true" class="viewer-icon">{icon}</span>
	<h3 class="viewer-title">{title}</h3>
	<p class="viewer-text">{text}</p>
	{#if meta}
		<p class="viewer-meta">{meta}</p>
	{/if}
	<div class="viewer-actions">
		{@render children?.()}
	</div>
</div>
