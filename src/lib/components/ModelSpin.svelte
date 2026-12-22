<script>
	import { onMount } from 'svelte';
	import { createModel } from '#lib/three/models.js';

	/** @type {{ slug: string, kind?: string | null }} */
	let { slug, kind = null } = $props();

	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();

	onMount(() => {
		if (!canvas || !kind) return;
		const handle = createModel(canvas, kind);
		if (!handle) return;

		// A modell a sor linkjében ül: a sorra vitt egér és az érintés is gyorsítja.
		/** @type {HTMLElement} */
		const host = /** @type {HTMLElement} */ (canvas.closest('a') ?? canvas);

		/** @param {PointerEvent} event */
		const onPointerEnter = (event) => {
			if (event.pointerType === 'touch') return;
			handle.setBoost(true);
		};
		/** @param {PointerEvent} event */
		const onPointerLeave = (event) => {
			if (event.pointerType === 'touch') return;
			handle.setBoost(false);
		};
		const onPointerDown = () => handle.setBoost(true);
		const onPointerUp = () => handle.setBoost(false);
		const onPointerCancel = () => handle.setBoost(false);
		const onFocus = () => {
			if (host.matches(':focus-visible')) handle.setBoost(true);
		};
		const onBlur = () => handle.setBoost(false);

		host.addEventListener('pointerenter', onPointerEnter);
		host.addEventListener('pointerleave', onPointerLeave);
		host.addEventListener('pointerdown', onPointerDown);
		host.addEventListener('pointerup', onPointerUp);
		host.addEventListener('pointercancel', onPointerCancel);
		host.addEventListener('focus', onFocus);
		host.addEventListener('blur', onBlur);

		return () => {
			host.removeEventListener('pointerenter', onPointerEnter);
			host.removeEventListener('pointerleave', onPointerLeave);
			host.removeEventListener('pointerdown', onPointerDown);
			host.removeEventListener('pointerup', onPointerUp);
			host.removeEventListener('pointercancel', onPointerCancel);
			host.removeEventListener('focus', onFocus);
			host.removeEventListener('blur', onBlur);
			handle.dispose();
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
