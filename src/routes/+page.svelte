<script lang="ts">
    import { loadProjects } from "$lib";
    import ProjectCard from "$lib/components/ProjectCard.svelte";
    import ImageLightbox from "$lib/components/ImageLightbox.svelte";
    import RecentPosts from "$lib/components/RecentPosts.svelte";

    const projects = loadProjects();

    // lightbox state
    let previewOpen = false;
    let previewSrc: string | null = null;
    let previewAlt = "";

    function onPreview(e: CustomEvent<{ src: string; alt: string }>) {
        previewSrc = e.detail.src;
        previewAlt = e.detail.alt;
        previewOpen = true;
    }
</script>

<svelte:head>
    <title>Mihail Anghelici — Projects</title>
    <meta name="description" content="Software engineer, side projects, and developer tools by Mihail Anghelici." />
</svelte:head>

<h1 class="sr-only">Mihail Anghelici’s personal site</h1>

<RecentPosts />

<!-- projects -->
<h2 class="mt-10 text-2xl font-semibold tracking-tight">Recent Projects</h2>
<div class="mt-2 h-px w-full bg-white/10"></div>

<section class="mt-6 space-y-4">
    {#each projects as p}
        <ProjectCard project={p} on:preview={onPreview} />
    {/each}
</section>

<ImageLightbox
    open={previewOpen}
    src={previewSrc}
    alt={previewAlt}
    on:close={() => (previewOpen = false)}
/>
