<script>
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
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

	// A kezdőlap teljes szélességű, a többi oldal középre zárt oszlopban áll.
	const isHome = $derived(page.url.pathname === '/');

	function closeMenu() {
		isMenuOpen = false;
	}
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
	<link rel="preconnect" href="https://api.legyelinformatikus.hu" />
	<!-- A leggyakrabban használt betűtípus-változatok előtöltése (kevesebb villanás). -->
	{#if isHome}
		<link
			rel="preload"
			href="/fonts/fraunces-latin.woff2"
			as="font"
			type="font/woff2"
			crossorigin="anonymous"
		/>
		<link
			rel="preload"
			href="/fonts/fraunces-latin-ext.woff2"
			as="font"
			type="font/woff2"
			crossorigin="anonymous"
		/>
		<link
			rel="preload"
			href="/fonts/archivo-latin.woff2"
			as="font"
			type="font/woff2"
			crossorigin="anonymous"
		/>
		<link
			rel="preload"
			href="/fonts/archivo-latin-ext.woff2"
			as="font"
			type="font/woff2"
			crossorigin="anonymous"
		/>
	{:else}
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
	{/if}
</svelte:head>

<div class="site-shell">
	<!-- UGRÁS A TARTALOMRA
	     Az első Tab a fejléc linkjei helyett ide visz, így a billentyűzetes
	     felhasználó nem kényszerül az egész menü végigtabolására. -->
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[var(--bg)] focus:px-4 focus:py-3 focus:text-base focus:font-semibold focus:text-[var(--fg)]"
	>
		Ugrás a tartalomra
	</a>

	<!-- FEJLÉC -->
	<header class="site-header sticky top-0 z-50 w-full">
		<div
			class="site-header-inner mx-auto flex h-14 w-full max-w-[82rem] items-center justify-between gap-2 sm:h-16"
		>
			<!-- LOGO -->
			<a
				href="/"
				onclick={closeMenu}
				class="site-brand flex min-w-0 items-center gap-2"
			>
				<span class="site-brand-mark shrink-0">&lt;/&gt;</span>
				<span class="truncate">Legyél Informatikus!</span>
			</a>

			<!-- JOBB OLDAL: asztali navigáció, téma váltó, mobil menü gomb -->
			<div class="flex items-center gap-1">
				<nav class="hidden items-center gap-0.5 md:flex" aria-label="Fő navigáció">
				{#each CLASSES as item (item.slug)}
					<a
						href={`/${item.slug}`}
						aria-current={activeSlug === item.slug ? 'page' : undefined}
						class="site-nav-link whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium lg:px-3"
					>
						{item.name}
					</a>
				{/each}
				</nav>

				<!-- KERESÉS GOMB (minden oldalon) -->
				<a
					href="/kereses"
					onclick={closeMenu}
					class="site-search-link inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-2"
					aria-label="Keresés"
					title="Keresés"
					aria-current={page.url.pathname === '/kereses' ? 'page' : undefined}
				>
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<circle cx="11" cy="11" r="7" />
						<path d="m20 20-3.5-3.5" />
					</svg>
				</a>

				<ThemeToggle />

				<!-- HAMBURGER GOMB (MOBIL) -->
			<button
				type="button"
				class="site-menu-button inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-2 md:hidden"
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
		</div>

		<!--
			MOBIL NAVIGÁCIÓ
			A menü mindig a DOM-ban van, a nyitás/zárás a rácssor magasságát
			animálja (0fr <-> 1fr), ezért mindkét irányban simán csúszik. Zárva
			`inert`, így a linkek nem kapnak fókuszt és nem olvassa fel őket a
			képernyőolvasó.
		-->
		<div
			class="site-mobile-panel site-header-inner grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden {isMenuOpen
				? 'grid-rows-[1fr] border-t opacity-100'
				: 'grid-rows-[0fr] opacity-0'}"
			inert={!isMenuOpen}
			aria-hidden={!isMenuOpen}
		>
			<nav id="mobile-menu" class="min-h-0 md:hidden" aria-label="Mobil navigáció">
				<ul class="flex flex-col gap-1 pt-2 pb-3">
					{#each CLASSES as item (item.slug)}
						<li>
							<a
								href={`/${item.slug}`}
								onclick={closeMenu}
								aria-current={activeSlug === item.slug ? 'page' : undefined}
								class="site-nav-link block rounded-md px-3 py-2.5 text-base font-medium"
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
		class="w-full flex-1 focus-visible:outline-none {isHome
			? ''
			: 'mx-auto max-w-[82rem] px-[clamp(1.25rem,5vw,4.5rem)] py-10 sm:py-14'}"
	>
		{@render children?.()}
	</main>

	<!-- LÁBLÉC -->
	<footer class="site-footer px-3 py-8 text-center text-xs sm:text-sm">
		<p>&copy; {new Date().getFullYear()} Legyél Informatikus. Minden jog fenntartva.</p>
	</footer>
</div>
