<script>
	import { onMount } from 'svelte';

	/** @type {{ url: string }} */
	let { url } = $props();

	/** @type {'loading' | 'ready' | 'error'} */
	let status = $state('loading');

	/** @type {HTMLElement | undefined} */
	let host = $state();

	// A nézegető eszköztárának feliratai angolul vannak beépítve, ezért itt fordítjuk őket.
	/** @type {Record<string, string>} */
	const LABELS = {
		Presentation: 'Prezentáció',
		'Slide navigation': 'Lapozás a diák között',
		'First slide': 'Első dia',
		'Previous slide': 'Előző dia',
		'Next slide': 'Következő dia',
		'Last slide': 'Utolsó dia',
		Play: 'Lejátszás',
		Pause: 'Szünet',
		Fullscreen: 'Teljes képernyő'
	};
	/** @type {Record<string, string>} */
	const ROLE_DESC = { presentation: 'prezentáció', slide: 'dia' };
	const SLIDE_RE = /^Slide (\d+)$/;

	/**
	 * @param {string | null} value
	 * @returns {string | null}
	 */
	function translate(value) {
		if (!value) return null;
		const known = LABELS[value];
		if (typeof known === 'string') return known;
		const slide = SLIDE_RE.exec(value);
		return slide ? `${slide[1]}. dia` : null;
	}

	/** @param {HTMLElement | undefined} root */
	function localize(root) {
		if (!root) return;
		for (const el of root.querySelectorAll('[aria-label], [title], [aria-roledescription]')) {
			for (const attr of ['aria-label', 'title']) {
				const hu = translate(el.getAttribute(attr));
				if (hu) el.setAttribute(attr, hu);
			}
			const role = el.getAttribute('aria-roledescription');
			const huRole = role ? ROLE_DESC[role] : null;
			if (huRole) el.setAttribute('aria-roledescription', huRole);
		}
	}

	// A nézegető nagy (kb. 130 KB gzip), ezért csak itt, kattintás után töltjük be.
	onMount(() => {
		let cancelled = false;
		/** @type {import('@meshesha/pptxjs').PptxViewer | undefined} */
		let viewer;

		(async () => {
			try {
				const { PptxViewer } = await import('@meshesha/pptxjs');
				if (cancelled || !host) return;

				viewer = new PptxViewer(host, { mode: 'slideshow', scale: 'contain' });

				// A lejátszás gomb feliratát a könyvtár minden állapotváltáskor újraírja,
				// ezért a metódust becsomagoljuk, és utána fordítunk.
				const internals = /** @type {any} */ (viewer);
				const updateToolbar = internals.updateToolbar.bind(viewer);
				internals.updateToolbar = () => {
					updateToolbar();
					localize(host);
				};

				await viewer.load(`/pptx?url=${encodeURIComponent(url)}`);
				if (!cancelled) status = 'ready';
			} catch {
				if (!cancelled) status = 'error';
			}
		})();

		return () => {
			cancelled = true;
			viewer?.destroy();
		};
	});
</script>

<div class="pptx-stage">
	<div class="pptx-host" bind:this={host}></div>

	{#if status === 'loading'}
		<p class="pptx-status">A prezentáció betöltése…</p>
	{:else if status === 'error'}
		<div class="pptx-status">
			<p>A prezentációt nem sikerült megjeleníteni.</p>
			<a href={url} download class="viewer-link">Letöltés</a>
		</div>
	{/if}
</div>

<style>
	.pptx-stage {
		position: relative;
		overflow: hidden;
		height: 100%;
	}

	.pptx-host {
		height: 100%;
	}

	.pptx-status {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 1.5rem;
		text-align: center;
		font-size: 0.9375rem;
		color: var(--muted);
		background: var(--bg);
	}
</style>
