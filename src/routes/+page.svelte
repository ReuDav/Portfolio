<script>
	import { CLASSES } from '#lib/classes.js';
	import ModelSpin from '#lib/components/ModelSpin.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { CLASS_MODELS } from '#lib/three/models.js';
</script>

<Seo
	title="Informatikai segédanyagok"
	description="Informatikai segédanyagok, tananyagok és diasorok évfolyamokra bontva."
/>

<div class="home">
	<!-- FŐCÍM: egyetlen fókuszpont, a nagy serif felirat, alatta a magyarázat. -->
	<section class="home-hero">
		<div class="home-hero-inner">
			<h1 class="home-title">
				<span class="home-title-first">Legyél</span>
				<span class="home-title-mark">Informatikus</span>
			</h1>

			<p class="home-lead">
				Informatikai segédanyagok és tananyagok, PDF-ben és diasorban, évfolyamra és tantárgyra
				bontva.
			</p>
		</div>
	</section>

	<!-- ÉVFOLYAMOK: a fő művelet, a papír alapon, forgó modellekkel. -->
	<section class="home-index" aria-label="Évfolyamok">
		<div class="home-index-inner">
			<ul class="home-list">
				{#each CLASSES as item (item.slug)}
					{@const model = CLASS_MODELS[item.slug] ?? null}
					<li>
						<a href={`/${item.slug}`} class="home-row">
							<span class="home-row-model">
								<ModelSpin slug={item.slug} kind={model} />
							</span>
							<span class="home-row-name">{item.name}</span>
							<span class="home-row-arrow" aria-hidden="true">→</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</section>
</div>
