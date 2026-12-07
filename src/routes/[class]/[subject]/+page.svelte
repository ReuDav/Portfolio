<script>
	import DocViewer from '#lib/components/DocViewer.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';

	/** @type {{ data: { classData: any, subject: any } }} */
	let { data } = $props();

	const classData = $derived(data.classData);
	const subject = $derived(data.subject);
</script>

<svelte:head>
	<title>{subject.name} – {classData.name} – Legyél Informatikus</title>
	{#if subject.description}
		<meta name="description" content={subject.description} />
	{/if}
</svelte:head>

<div class="flex flex-col gap-6 sm:gap-8">
	<a
		href={`/${classData.slug}`}
		class="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-400 transition-colors hover:text-white"
	>
		<span aria-hidden="true">←</span> {classData.name}
	</a>

	<PageHeader badge={classData.name} title={subject.name} subtitle={subject.description} />

	<DocViewer documents={subject.documents} />
</div>
