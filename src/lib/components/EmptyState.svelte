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

<div class="empty">
	<h2 class="empty-title">{title}</h2>

	<p class="empty-text">{text}</p>

	{#if linkHref && linkLabel}
		<a href={linkHref} class="btn-accent">{linkLabel}</a>
	{/if}
</div>
