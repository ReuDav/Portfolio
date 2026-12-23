<script>
	import { markedSegments } from '#lib/search.js';

	/**
	 * Szöveg a találó részek kiemelésével. Az ékezet nélküli egyezés is jelöl.
	 * @type {{ text: string, tokens?: string[] }}
	 */
	let { text, tokens = [] } = $props();
</script>

{#each markedSegments(text, tokens) as segment, i (i)}{#if segment.mark}<mark>{segment.text}</mark
		>{:else}{segment.text}{/if}{/each}
