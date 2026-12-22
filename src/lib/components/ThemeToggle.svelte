<script>
	import { onMount, tick } from 'svelte';

	let dark = $state(false);
	let ready = $state(false);

	/**
	 * A témát az <html> elemre írja. A `data-theme` azonnal érvényes, a
	 * tárolás csak a következő betöltéshez kell.
	 * @param {'light' | 'dark'} theme
	 * @param {boolean} persist
	 */
	function apply(theme, persist) {
		const root = document.documentElement;
		root.dataset.theme = theme;

		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute('content', theme === 'dark' ? '#171310' : '#f3eee4');

		if (persist) {
			try {
				localStorage.setItem('theme', theme);
			} catch {
				// Privát módban nem írható a tároló: a váltás akkor is működik.
			}
		}
	}

	onMount(() => {
		// A kezdő témát az app.html korai szkriptje már beállította.
		dark = document.documentElement.dataset.theme === 'dark';

		// A következő képkockától van átmenet: a betöltéskori állapot ne animálódjon.
		requestAnimationFrame(() => (ready = true));
	});

	/** @param {MouseEvent} event */
	function toggle(event) {
		const next = dark ? 'light' : 'dark';

		// Billentyűzetről (detail === 0) és csökkentett mozgásnál nincs animáció.
		const isKeyboard = event.detail === 0;
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const commit = () => {
			apply(next, true);
			dark = next === 'dark';
			return tick();
		};

		if (isKeyboard || reduceMotion || !document.startViewTransition) {
			commit();
			return;
		}

		// A kör a gomb közepétől indul, és a legtávolabbi sarkot is eléri.
		const button = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
		const rect = button?.getBoundingClientRect();
		const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
		const y = rect ? rect.top + rect.height / 2 : 0;
		const radius = Math.hypot(
			Math.max(x, window.innerWidth - x),
			Math.max(y, window.innerHeight - y)
		);
		const style = document.documentElement.style;
		style.setProperty('--theme-x', `${x}px`);
		style.setProperty('--theme-y', `${y}px`);
		style.setProperty('--theme-radius', `${radius}px`);

		document.startViewTransition(commit);
	}
</script>

<button
	type="button"
	class="theme-toggle"
	data-mode={dark ? 'dark' : 'light'}
	data-ready={ready}
	onclick={toggle}
	aria-label={dark ? 'Világos mód bekapcsolása' : 'Sötét mód bekapcsolása'}
>
	<svg
		class="theme-toggle-icon"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.7"
		stroke-linecap="round"
		aria-hidden="true"
	>
		<g class="theme-icon-sun">
			<circle cx="12" cy="12" r="4.2" />
			<path
				d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"
			/>
		</g>
		<path
			class="theme-icon-moon"
			d="M20.5 14.6A8.6 8.6 0 1 1 9.4 3.5a7 7 0 0 0 11.1 11.1Z"
		/>
	</svg>
</button>
