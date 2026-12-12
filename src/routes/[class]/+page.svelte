<script>
	import DocViewer from '#lib/components/DocViewer.svelte';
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
		<!-- Nincs egyetlen megjeleníthető anyag sem: rövid, szándékos üres állapot. -->
		<div
			class="mx-auto w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-10 text-center sm:py-14"
		>
			<span aria-hidden="true" class="text-4xl sm:text-5xl">📚</span>

			<h2 class="mt-4 text-xl font-bold text-white sm:text-2xl">Hamarosan érkeznek a tananyagok</h2>

			<p class="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
				Erre az évfolyamra még készülnek a segédanyagok. Addig nézd meg a korábbi évfolyamok
				anyagait: ott már sok PDF és diasor elérhető.
			</p>

			<a
				href="/"
				class="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-600 hover:text-white"
			>
				Évfolyamok böngészése
			</a>
		</div>
	{/if}
</div>
