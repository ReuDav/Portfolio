<script>
	/**
	 * Egy dokumentum a bal oldali listában: típus, cím, felirat, műveletek.
	 * @type {{
	 *   doc: any,
	 *   info: { label: string, kind: string, title: string, badgeClass: string },
	 *   size: string,
	 *   isSelected: boolean,
	 *   onSelect: (doc: any) => void
	 * }}
	 */
	let { doc, info, size, isSelected, onSelect } = $props();
</script>

<li class="doc-item" data-selected={isSelected}>
	<div class="doc-head">
		<span class="doc-kind doc-kind-{info.kind}">{info.label}</span>
		<h3 class="doc-title">{doc.title}</h3>
	</div>

	{#if doc.subtitle}
		<p class="doc-sub">{doc.subtitle}</p>
	{/if}

	<p class="doc-meta">{info.title}{size ? ` · ${size}` : ''}</p>

	<div class="doc-actions">
		<button type="button" onclick={() => onSelect(doc)} class="doc-select" aria-pressed={isSelected}>
			{isSelected ? 'Kiválasztva' : 'Kiválasztás'}
		</button>

		<a href={doc.url} download={doc.fileName} class="doc-download">
			<span aria-hidden="true">⬇</span> Letöltés ({info.label})
		</a>
	</div>
</li>
