/*
 * A témát még a festés előtt beállítja. Külső fájl, mert a szigorú CSP
 * (script-src 'self') az app.html-be írt sorokat nem engedi futni.
 */
(function () {
	try {
		var stored = localStorage.getItem('theme');
		var theme =
			stored === 'dark' || stored === 'light'
				? stored
				: window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light';

		document.documentElement.dataset.theme = theme;

		var meta = document.querySelector('meta[name="theme-color"]');
		if (meta) meta.setAttribute('content', theme === 'dark' ? '#171310' : '#f3eee4');
	} catch (error) {
		// Privát módban vagy tiltott tárolóval a világos téma az alapértelmezés.
	}
})();
