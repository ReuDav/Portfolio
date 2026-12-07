<script>
	import DocViewer from '#lib/components/DocViewer.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SubjectsGrid from '#lib/components/SubjectsGrid.svelte';

	/** @type {{ data: { classData: any } }} */
	let { data } = $props();

	const classData = $derived(data.classData);
	const subjects = $derived(Array.isArray(classData?.subjects) ? classData.subjects : []);
	const hasSubjects = $derived(subjects.length > 0);
</script>

<svelte:head>
	<title>{classData.name} – Legyél Informatikus</title>
	{#if classData.subtitle}
		<meta name="description" content={classData.subtitle} />
	{/if}
</svelte:head>

<div class="flex flex-col gap-6 sm:gap-8">
	<PageHeader badge={classData.name} title={classData.title} subtitle={classData.subtitle} />

	{#if hasSubjects}
		<SubjectsGrid classSlug={classData.slug} {subjects} />
	{:else}
		<DocViewer documents={classData.documents} />
	{/if}
</div>
