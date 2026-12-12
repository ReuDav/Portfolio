<script>
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { CLASSES } from '#lib/classes.js';
	import { resetPageReports } from '#lib/monitoring.js';
	import '../app.css';
	import { inject } from '@vercel/analytics';

	// A hibajelentés dedupe-ja és 20-as limitje oldalanként érvényes, ezért a
	// navigáció végén ürítjük (az első, betöltéskori hívás üres halmazt talál).
	afterNavigate(() => resetPageReports());

	// Az analytics szkriptet csak a Vercelről kiszolgált oldalakon töltjük be
	// (helyi preview-ban nincs /_vercel/insights, ami 404-et és konzolhibát adna).
	if (typeof window !== 'undefined') {
		const host = window.location.hostname;

		if (
			host.endsWith('.vercel.app') ||
			host === 'legyelinformatikus.hu' ||
			host === 'www.legyelinformatikus.hu'
		) {
			inject();
		}
	}

	/** @type {{children?: import('svelte').Snippet}} */
	let { children } = $props();

	let isMenuOpen = $state(false);

	// Az első útvonalszegmens az évfolyam slugja (pl. /9/programozas -> "9").
	const activeSlug = $derived(page.url.pathname.split('/')[1] ?? '');

	function closeMenu() {
		isMenuOpen = false;
	}
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
	<link rel="preconnect" href="https://api.legyelinformatikus.hu" />
	<!-- A leggyakrabban használt betűtípus-változatok előtöltése (kevesebb villanás). -->
	<link
		rel="preload"
		href="/fonts/ubuntu-400-latin.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/ubuntu-400-latin-ext.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

<div class="flex min-h-screen flex-col bg-slate-900 font-sans text-slate-200 antialiased">
	<!-- UGRÁS A TARTALOMRA
	     Az első Tab a fejléc linkjei helyett ide visz, így a billentyűzetes
	     felhasználó nem kényszerül az egész menü végigtabolására. -->
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-slate-100 focus:px-4 focus:py-3 focus:text-base focus:font-semibold focus:text-slate-900"
	>
		Ugrás a tartalomra
	</a>

	<!-- FEJLÉC -->
	<header class="sticky top-0 z-50 w-full border-b border-slate-700 bg-slate-800">
		<div
			class="mx-auto flex h-14 w-full max-w-[1800px] items-center justify-between gap-2 px-3 sm:h-16 sm:px-6 lg:px-8"
		>
			<!-- LOGO -->
			<a
				href="/"
				onclick={closeMenu}
				class="flex min-w-0 items-center gap-2 font-bold tracking-tight text-white transition-colors hover:text-slate-100"
			>
				<span class="shrink-0 font-mono text-slate-400">&lt;/&gt;</span>
				<span class="truncate text-base sm:text-lg">Legyél Informatikus!</span>
			</a>

			<!-- ASZTALI NAVIGÁCIÓ -->
			<nav class="hidden items-center gap-0.5 md:flex" aria-label="Fő navigáció">
				{#each CLASSES as item (item.slug)}
					<a
						href={`/${item.slug}`}
						aria-current={activeSlug === item.slug ? 'page' : undefined}
						class="whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white aria-[current=page]:bg-slate-700 aria-[current=page]:text-white lg:px-3"
					>
						{item.name}
					</a>
				{/each}
			</nav>

			<!-- HAMBURGER GOMB (MOBIL) -->
			<button
				type="button"
				class="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-700 md:hidden"
				onclick={() => (isMenuOpen = !isMenuOpen)}
				aria-label="Menü kapcsolása"
				aria-expanded={isMenuOpen}
				aria-controls="mobile-menu"
			>
				<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
					{#if isMenuOpen}
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					{:else}
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					{/if}
				</svg>
			</button>
		</div>

		<!--
			MOBIL NAVIGÁCIÓ
			A menü mindig a DOM-ban van, a nyitás/zárás a rácssor magasságát
			animálja (0fr <-> 1fr), ezért mindkét irányban simán csúszik. Zárva
			`inert`, így a linkek nem kapnak fókuszt és nem olvassa fel őket a
			képernyőolvasó.
		-->
		<div
			class="grid overflow-hidden bg-slate-800 transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden {isMenuOpen
				? 'grid-rows-[1fr] border-t border-slate-700 opacity-100'
				: 'grid-rows-[0fr] opacity-0'}"
			inert={!isMenuOpen}
			aria-hidden={!isMenuOpen}
		>
			<nav id="mobile-menu" class="min-h-0 md:hidden" aria-label="Mobil navigáció">
				<ul class="flex flex-col gap-1 px-3 pt-2 pb-3">
					{#each CLASSES as item (item.slug)}
						<li>
							<a
								href={`/${item.slug}`}
								onclick={closeMenu}
								aria-current={activeSlug === item.slug ? 'page' : undefined}
								class="block rounded-md px-3 py-2.5 text-base font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white aria-[current=page]:bg-slate-700 aria-[current=page]:text-white"
							>
								{item.name}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</div>
	</header>

	<!-- TARTALOM -->
	<main
		id="main-content"
		tabindex="-1"
		class="mx-auto w-full max-w-[1800px] flex-1 px-3 py-4 focus-visible:outline-none sm:px-6 sm:py-6 lg:px-8 lg:py-8"
	>
		{@render children?.()}
	</main>

	<!-- LÁBLÉC -->
	<footer
		class="border-t border-slate-700 bg-slate-800 px-3 py-5 text-center text-xs text-slate-400 sm:text-sm"
	>
		<p>&copy; {new Date().getFullYear()} Legyél Informatikus. Minden jog fenntartva.</p>
	</footer>
</div>
