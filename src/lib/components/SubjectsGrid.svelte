<script>
	import ModelSpin from '#lib/components/ModelSpin.svelte';
	import { SUBJECT_MODELS } from '#lib/three/models.js';

	/** @type {{ classSlug?: string, subjects?: any[] }} */
	let { classSlug = '', subjects = [] } = $props();
</script>

<ul class="index-list">
	{#each subjects as subject (subject.slug)}
		{@const count = Array.isArray(subject.documents) ? subject.documents.length : 0}
		{@const model = SUBJECT_MODELS[subject.slug] ?? null}

		<li>
			<a href={`/${classSlug}/${subject.slug}`} class="index-row">
				<span class="index-row-main">
					{#if model}
						<span class="index-row-model">
							<ModelSpin slug={subject.slug} kind={model} />
						</span>
					{/if}
					<span class="index-row-name">{subject.name}</span>
				</span>

				<span class="index-row-aside">
					<span>{count > 0 ? `${count} tananyag` : 'Hamarosan'}</span>
					<span class="index-row-arrow" aria-hidden="true">→</span>
				</span>

				{#if subject.description}
					<span class="index-row-desc">{subject.description}</span>
				{/if}
			</a>
		</li>
	{/each}
</ul>
