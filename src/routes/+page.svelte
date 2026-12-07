<script>
	import { CLASSES } from '#lib/classes.js';
</script>

<svelte:head>
	<title>Legyél Informatikus – Informatikai segédanyagok</title>
	<meta
		name="description"
		content="Informatikai segédanyagok, tananyagok és diasorok évfolyamokra bontva."
	/>
</svelte:head>

<div class="flex flex-col gap-6 sm:gap-8">
	<header class="border-b border-slate-700 pb-5 sm:pb-6">
		<span
			class="mb-2 inline-block rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-300 sm:px-3 sm:text-xs"
		>
			Informatika
		</span>

		<h1 class="text-[clamp(1.5rem,3.6vw,2.75rem)] font-extrabold leading-tight text-white">
			Üdvözöllek a Legyél Informatikus weboldalán! :)
		</h1>

		<p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
			Itt mindenféle informatikai segédanyagot megtalálsz!
		</p>
	</header>

	<section class="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 xl:grid-cols-3">
		{#each CLASSES as item (item.slug)}
			<a
				href={`/${item.slug}`}
				class="group flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-slate-700 bg-slate-800 p-5 transition-all hover:border-slate-500 hover:bg-slate-800/80 hover:shadow-xl sm:p-6"
			>
				<div class="flex items-center gap-3">
					<span
						class="shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-lg text-slate-400"
					>
						{item.short}
					</span>
					<h2 class="min-w-0 text-xl font-bold leading-snug text-white break-words sm:text-2xl">
						{item.name}
					</h2>
				</div>

				<div
					class="flex items-center justify-between gap-3 border-t border-slate-700/60 pt-4 text-sm font-semibold text-slate-300 transition-colors group-hover:text-white"
				>
					<span>Tananyagok</span>
					<span class="shrink-0 transition-transform group-hover:translate-x-1">Megnyitás →</span>
				</div>
			</a>
		{/each}
	</section>
</div>
