<script>
	import { onMount } from 'svelte';

	/** @type {{ slug: string, kind?: string | null }} */
	let { slug, kind = null } = $props();

	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();

	onMount(() => {
		if (!canvas || !kind) return;

		/** @type {HTMLCanvasElement} */
		const target = canvas;
		let disposed = false;

		/** @type {{ setBoost: (on: boolean) => void, dispose: () => void } | null} */
		let handle = null;

		// A modell a sor linkjében ül: a sorra vitt egér és az érintés is gyorsítja.
		/** @type {HTMLElement} */
		const host = /** @type {HTMLElement} */ (target.closest('a') ?? target);

		/** @param {PointerEvent} event */
		const onPointerEnter = (event) => {
			if (event.pointerType === 'touch') return;
			handle?.setBoost(true);
		};
		/** @param {PointerEvent} event */
		const onPointerLeave = (event) => {
			if (event.pointerType === 'touch') return;
			handle?.setBoost(false);
		};
		const onPointerDown = () => handle?.setBoost(true);
		const onPointerUp = () => handle?.setBoost(false);
		const onPointerCancel = () => handle?.setBoost(false);
		const onFocus = () => {
			if (host.matches(':focus-visible')) handle?.setBoost(true);
		};
		const onBlur = () => handle?.setBoost(false);

		host.addEventListener('pointerenter', onPointerEnter);
		host.addEventListener('pointerleave', onPointerLeave);
		host.addEventListener('pointerdown', onPointerDown);
		host.addEventListener('pointerup', onPointerUp);
		host.addEventListener('pointercancel', onPointerCancel);
		host.addEventListener('focus', onFocus);
		host.addEventListener('blur', onBlur);

		// A three.js nagy csomag: csak az első felhasználói mozdulatra (vagy
		// rövid várakozás után) töltődik be, így az első megjelenítést nem
		// lassítja. A modell dekoráció, az oldal nélküle is teljes.
		const FALLBACK_DELAY = 4000;
		const INTENT_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];

		let delayId = 0;
		let started = false;

		const start = async () => {
			if (disposed || started) return;
			started = true;
			stopWaiting();

			const { createModel } = await import('#lib/three/models.js');
			if (disposed) return;

			handle = createModel(target, kind);
		};

		const onIntent = () => void start();

		function stopWaiting() {
			if (delayId) clearTimeout(delayId);
			window.removeEventListener('load', schedule);
			for (const name of INTENT_EVENTS) window.removeEventListener(name, onIntent);
		}

		function schedule() {
			if (disposed || started) return;

			for (const name of INTENT_EVENTS) {
				window.addEventListener(name, onIntent, { passive: true, once: true });
			}

			delayId = window.setTimeout(() => void start(), FALLBACK_DELAY);
		}

		if (document.readyState === 'complete') schedule();
		else window.addEventListener('load', schedule, { once: true });

		return () => {
			disposed = true;
			stopWaiting();

			host.removeEventListener('pointerenter', onPointerEnter);
			host.removeEventListener('pointerleave', onPointerLeave);
			host.removeEventListener('pointerdown', onPointerDown);
			host.removeEventListener('pointerup', onPointerUp);
			host.removeEventListener('pointercancel', onPointerCancel);
			host.removeEventListener('focus', onFocus);
			host.removeEventListener('blur', onBlur);
			handle?.dispose();
		};
	});
</script>

{#if kind}
	<canvas
		bind:this={canvas}
		class="model-canvas"
		width="176"
		height="176"
		aria-hidden="true"
		data-model={kind}
		data-slug={slug}
	></canvas>
{/if}
