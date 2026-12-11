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

<section class="mx-auto flex w-full max-w-2xl flex-col gap-5 py-6 sm:py-10">
	<div class="rounded-xl border border-slate-700 bg-slate-800 p-6 sm:p-8">
		<span
			class="mb-3 inline-block rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-slate-300 sm:text-xs"
		>
			{status}
		</span>

		<h1 class="text-2xl font-extrabold leading-tight text-white sm:text-3xl">{heading}</h1>

		<p class="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">{description}</p>

		{#if detail}
			<p class="mt-2 text-xs text-slate-400 sm:text-sm">{detail}</p>
		{/if}

		<div class="mt-6 flex flex-col gap-2 sm:flex-row">
			{#if isUnavailable}
				<button
					type="button"
					onclick={retry}
					class="min-h-11 rounded-lg bg-slate-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-500"
				>
					↻ Újrapróbálom
				</button>
			{/if}

			<a
				href="/"
				class="flex min-h-11 items-center justify-center rounded-lg border border-slate-500 px-5 py-2.5 text-center text-sm font-semibold text-slate-200 transition-colors hover:border-slate-400 hover:text-white"
			>
				Kezdőlap
			</a>
		</div>
	</div>
</section>
