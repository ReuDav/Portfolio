<script>
	/** @type {{ title?: string, subtitle?: string }} */
	let { title = '', subtitle = '' } = $props();
</script>

<header>
	<h1 class="page-title">{title}</h1>

	{#if subtitle}
		<p class="page-lead">{subtitle}</p>
	{/if}
</header>
