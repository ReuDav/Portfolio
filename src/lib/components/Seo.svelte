<script>
	import { page } from '$app/state';
	import { siteOrigin } from '#lib/origin.js';

	/**
	 * Megosztási (Open Graph / Twitter) és keresőmotor-meta tagek egy helyen.
	 * Az URL-eket az aktuális oldal originjéből képezi, így a Vercel preview
	 * domainen is helyes abszolút linkek kerülnek a fejlécbe.
	 *
	 * @type {{
	 *   title: string,
	 *   description?: string,
	 *   image?: string,
	 *   imageAlt?: string,
	 *   type?: string
	 * }}
	 */
	let {
		title,
		description = '',
		image = '/og-image.jpg',
		imageAlt = 'Legyél Informatikus – informatikai segédanyagok',
		type = 'website'
	} = $props();

	const SITE_NAME = 'Legyél Informatikus';
	const FALLBACK_DESCRIPTION =
		'Informatikai segédanyagok, tananyagok és diasorok évfolyamokra és tantárgyakra bontva.';
	const IMAGE_WIDTH = '1392';
	const IMAGE_HEIGHT = '752';

	const fullTitle = $derived(title === SITE_NAME ? title : `${title} – ${SITE_NAME}`);
	const descriptionText = $derived(description || FALLBACK_DESCRIPTION);
	// Az origin a Host fejlécből jön, ezért csak ismert hosztot fogadunk el
	// (idegen domain ne kerülhessen a canonical/OG tagekbe).
	const origin = $derived(siteOrigin(page.url));
	const canonical = $derived(`${origin}${page.url.pathname}`);
	const imageUrl = $derived(new URL(image, origin).href);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={descriptionText} />
	<link rel="canonical" href={canonical} />

	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="hu_HU" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={descriptionText} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content={IMAGE_WIDTH} />
	<meta property="og:image:height" content={IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={imageAlt} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={descriptionText} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />
</svelte:head>
