<script lang="ts">
    import { loadProjects } from "$lib";
    import ProjectCard from "$lib/components/ProjectCard.svelte";
    import ImageLightbox from "$lib/components/ImageLightbox.svelte";

    import { LinkedinSolid, GithubSolid } from "flowbite-svelte-icons";

    const profilePicture = "/profile-picture.jpeg";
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

<div class="min-h-screen bg-black text-zinc-100">
    <div class="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6">
        <!-- Profile picture -->
        <div class="w-full text-center flex flex-col items-center mb-4 mt-6">
            <img
                src={profilePicture}
                alt=""
                class="inline-block w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full"
            />
        </div>

        <!-- header -->
        <div class="flex flex-col items-center text-center">
            <h1 class="text-4xl font-bold tracking-tight">Mihail Anghelici</h1>
            <p class="mt-2 text-sm uppercase tracking-widest text-zinc-400">
                personal site
            </p>
        </div>

        <div class="flex flex-row gap-3 justify-center mt-4">
            <a href="https://linkedin.com/in/mihail-anghelici" target="_blank">
                <LinkedinSolid class="w-6 h-6" />
            </a>
            <a href="https://github.com/hexaquarks" target="_blank">
                <GithubSolid class="w-6 h-6" />
            </a>
        </div>

        <!-- intro -->
        <div
            class="mt-8 rounded-2xl border border-white/5 bg-zinc-900/40 p-6 sm:p-7"
        >
            <p class="leading-7 text-zinc-300">
                Software engineer with a BSc in Physics and Computer Science from
                McGill.
            </p>
            <p class="mt-4 leading-7 text-zinc-300">
                I’ve built and maintained production software across several
                systems, primarily in C++.
            </p>
            <p class="mt-4 leading-7 text-zinc-300">
                Outside of work, I build side projects, usually around whatever
                I’m curious about at the time. Lately that’s been developer tools,
                AI agents, and agentic engineering.
            </p>
        </div>

        <!-- projects -->
        <h2 class="mt-10 text-2xl font-semibold tracking-tight">Projects</h2>
        <div class="mt-2 h-px w-full bg-white/10"></div>

        <section class="mt-6 space-y-4">
            {#each projects as p}
                <ProjectCard project={p} on:preview={onPreview} />
            {/each}
        </section>
    </div>
</div>

<ImageLightbox
    open={previewOpen}
    src={previewSrc}
    alt={previewAlt}
    on:close={() => (previewOpen = false)}
/>
