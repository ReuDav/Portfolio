<script>
	import DocViewer from '#lib/components/DocViewer.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import SubjectsGrid from '#lib/components/SubjectsGrid.svelte';
	import { hasStudyMaterial } from '#lib/documents.js';

	/** @type {{ data: { classData: any } }} */
	let { data } = $props();

	const classData = $derived(data.classData);

	// Üres kártya nem jelenik meg: csak PDF-es vagy PowerPointos tantárgy marad.
	const subjects = $derived(
		(Array.isArray(classData?.subjects) ? classData.subjects : []).filter(hasStudyMaterial)
	);
	const documents = $derived(Array.isArray(classData?.documents) ? classData.documents : []);
	const hasSubjects = $derived(subjects.length > 0);
</script>

<Seo title={classData.name} description={classData.subtitle} />

<div class="flex flex-col gap-6 sm:gap-8">
	<PageHeader badge={classData.name} title={classData.title} subtitle={classData.subtitle} />

	<!-- A tantárgyak és az osztályszintű dokumentumok egymás mellett is megjelennek. -->
	{#if hasSubjects}
		<SubjectsGrid classSlug={classData.slug} {subjects} />
	{/if}

	{#if documents.length > 0}
		<DocViewer {documents} />
	{:else if !hasSubjects}
		<!-- Nincs egyetlen megjeleníthető anyag sem. -->
		<EmptyState
			text="Erre az évfolyamra még készülnek a segédanyagok. Addig nézd meg a korábbi évfolyamok anyagait: ott már sok PDF és diasor elérhető."
			linkHref="/"
			linkLabel="Évfolyamok böngészése"
		/>
	{/if}
</div>
