import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Helyi fejlesztéshez: a /api kérések az éles PHP API-ra menjenek.
// Így a dev/preview szerver same-origin kérést lát (a SvelteKit dev módban
// CORS-ellenőrzést futtat a load függvények fetch-ein).
const apiProxy = {
	'/api': {
		target: 'https://api.legyelinformatikus.hu',
		changeOrigin: true
	}
};

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// A kis CSS-t inline-oljuk, így nem blokkolja a renderelést.
			inlineStyleThreshold: 8192,
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({
				runtime: 'nodejs24.x'
			})
		})
	],
	server: { proxy: apiProxy },
	preview: { proxy: apiProxy }
});
