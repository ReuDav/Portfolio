<script>
	import { page } from '$app/state';

	/**
	 * Saját hibaoldal: a `load` által dobott hibák (404, 503) ide futnak be,
	 * a layout fejléc/lábléc marad, ezért itt csak a tartalom van.
	 */
	const status = $derived(page.status ?? 500);
	const isNotFound = $derived(status === 404);
	const isUnavailable = $derived(status >= 500);

	const heading = $derived(
		isNotFound ? 'Az oldal nem található' : isUnavailable ? 'Átmeneti hiba történt' : 'Hiba'
	);

	const description = $derived(
		isNotFound
			? 'A keresett oldal nem létezik, vagy elköltözött. Ellenőrizd a címet, vagy válassz évfolyamot a menüből.'
			: 'A tananyagok jelenleg nem érhetők el. Az oldal mögötti szolgáltatás átmenetileg nem válaszol – kérjük, próbáld újra néhány perc múlva.'
	);

	// Csak ismert, de hiányzó tartalomnál van részlet (pl. „Ismeretlen tantárgy”);
	// teljesen ismeretlen útvonalnál a load nem ad ilyet.
	const detail = $derived(page.error?.detail ?? '');

	function retry() {
		location.reload();
	}
</script>

<svelte:head>
	<title>{heading} – Legyél Informatikus</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section class="error">
	<p class="error-status">{status}</p>

	<h1 class="error-title">{heading}</h1>

	<p class="error-text">{description}</p>

	{#if detail}
		<p class="error-detail">{detail}</p>
	{/if}

	<div class="error-actions">
		{#if isUnavailable}
			<button type="button" onclick={retry} class="btn-accent">↻ Újrapróbálom</button>
		{/if}

		<a href="/" class="link-quiet">Kezdőlap</a>
	</div>
</section>
