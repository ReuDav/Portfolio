<script>
	import DocViewer from '#lib/components/DocViewer.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import SubjectsGrid from '#lib/components/SubjectsGrid.svelte';

	/** @type {{ data: { classData: any } }} */
	let { data } = $props();

	const classData = $derived(data.classData);

	/**
	 * Csak akkor van kártya, ha a tantárgyhoz tartozik PDF vagy PowerPoint fájl.
	 * Az üres kártya („Hamarosan”) eddig foglalta a helyet.
	 * @param {any} subject
	 * @returns {boolean}
	 */
	function hasMaterial(subject) {
		const docs = Array.isArray(subject?.documents) ? subject.documents : [];

		return docs.some((/** @type {any} */ doc) =>
			/\.(pdf|pptx?)$/i.test(String(doc?.fileName ?? doc?.url ?? ''))
		);
	}

	const subjects = $derived(
		(Array.isArray(classData?.subjects) ? classData.subjects : []).filter(hasMaterial)
	);
	const documents = $derived(Array.isArray(classData?.documents) ? classData.documents : []);
	const hasSubjects = $derived(subjects.length > 0);
	const hasDocuments = $derived(documents.length > 0);
</script>

<Seo title={classData.name} description={classData.subtitle} />

<div class="flex flex-col gap-6 sm:gap-8">
	<PageHeader badge={classData.name} title={classData.title} subtitle={classData.subtitle} />

	<!-- A tantárgyak és az osztályszintű dokumentumok egymás mellett is megjelennek. -->
	{#if hasSubjects}
		<SubjectsGrid classSlug={classData.slug} {subjects} />
	{/if}

	{#if hasDocuments}
		<DocViewer {documents} />
	{:else if !hasSubjects}
		<!-- Se tantárgy, se dokumentum: a nézegető „Hamarosan” állapota jelenik meg. -->
		<DocViewer documents={[]} />
	{/if}
</div>
