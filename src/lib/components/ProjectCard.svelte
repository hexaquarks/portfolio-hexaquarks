<script lang="ts">
    import { GithubSolid, LinkOutline, ThumbtackSolid } from "flowbite-svelte-icons";
    import type { Project } from "$lib/types";
    import { createEventDispatcher } from "svelte";

    export let project: Project;

    // local expand state (kept in the card)
    let expanded = false;
    const descId = (slug: string) => `desc-${slug}`;

    // let parent open the lightbox
    const dispatch = createEventDispatcher<{
        preview: { src: string; alt: string };
    }>();

    function openPreview() {
        if (project.cover)
            dispatch("preview", {
                src: project.cover,
                alt: project.title ?? "Preview",
            });
    }
</script>

<article
    class={`group rounded-2xl border bg-zinc-900/60 p-4 transition-all duration-200 hover:bg-zinc-900 hover:-translate-y-0.5 hover:shadow-xl ${
        project.pinned === true
            ? "border-amber-300/40 hover:border-amber-300/60"
            : "border-white/10 hover:border-white/20"
    }`}
    class:pinned={project.pinned === true}
>
    <div class="flex flex-col sm:flex-row items-stretch gap-4">
        <!-- LEFT column -->
        <div class="min-w-0 flex-1">
            {#if project.pinned === true}
                <div
                    class="mb-3 inline-flex items-center gap-1.5 rounded-md bg-amber-300 px-2.5 py-1 text-xs font-semibold text-zinc-950"
                >
                    <ThumbtackSolid class="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pinned</span>
                </div>
            {/if}

            <!-- Title row with MOBILE actions next to title -->
            <div class="flex items-start gap-3">
                <h3 class="text-xl font-semibold leading-tight truncate flex-1">
                    {project.title}
                </h3>

                <!-- mobile actions: icon + label pills -->
                <div class="ml-2 flex items-center gap-2 sm:hidden">
                    {#if project.repo}
                        <a
                            href={project.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-white/25 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                        >
                            <GithubSolid class="w-3.5 h-3.5" />
                            <span>GitHub</span>
                        </a>
                    {/if}
                    {#if project.site}
                        <a
                            href={project.site}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-white/25 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                        >
                            <LinkOutline class="w-3.5 h-3.5" />
                            <span>Live</span>
                        </a>
                    {/if}
                </div>
            </div>

            {#if project.date}
                <div class="mt-0.5 text-sm text-zinc-500">{project.date}</div>
            {/if}

            <!-- Toggle button (covers description + tags) -->
            <button
                type="button"
                class="mt-2 w-full text-left appearance-none bg-transparent p-0 outline-none cursor-pointer"
                aria-expanded={expanded}
                aria-controls={descId(project.slug)}
                on:click={() => (expanded = !expanded)}
            >
                {#if project.excerpt}
                    <div
                        id={descId(project.slug)}
                        class="relative overflow-hidden transition-[max-height] duration-500 ease-in-out"
                        style:max-height={expanded ? "14rem" : "2.75rem"}
                    >
                        <p
                            class={`text-sm text-zinc-300 ${expanded ? "clamp-9" : "clamp-2"}`}
                        >
                            {project.excerpt}
                        </p>
                    </div>
                {/if}

                {#if project.tags?.length}
                    <div class="mt-3 flex flex-wrap gap-2">
                        {#each project.tags as t}
                            <span
                                class="rounded-full border border-white/10 px-2 py-0.5 text-xs text-zinc-300"
                                >{t}</span
                            >
                        {/each}
                    </div>
                {/if}
            </button>
        </div>

        <!-- RIGHT: thumbnail (click to open fullscreen preview) -->
        {#if project.cover}
            <div class="sm:ml-2 w-full sm:w-44">
                <button
                    type="button"
                    class="block w-full cursor-zoom-in"
                    aria-label="Open image preview"
                    on:click={openPreview}
                >
                    <div
                        class="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/20"
                    >
                        <img
                            src={project.cover}
                            alt={project.title ?? ""}
                            class={`absolute inset-0 h-full w-full transition-transform duration-300 ${
                                project.cover_fit === "contain"
                                    ? "object-contain"
                                    : "object-cover group-hover:scale-[1.04]"
                            }`}
                            loading="lazy"
                        />
                        <div
                            class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style="background: radial-gradient(120% 80% at 100% 0%, rgba(255,255,255,0.08), transparent 60%);"
                        />
                    </div>
                </button>
            </div>
        {/if}

        <!-- DESKTOP actions -->
        <div class="hidden sm:flex sm:flex-col sm:items-end gap-2">
            {#if project.repo}
                <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub"
                    class="inline-flex w-8 h-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                >
                    <GithubSolid class="w-4 h-4" />
                </a>
            {/if}
            {#if project.site}
                <a
                    href={project.site}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open project"
                    class="inline-flex w-8 h-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                >
                    <LinkOutline class="w-4 h-4" />
                </a>
            {/if}
        </div>
    </div>
</article>

<style>
    .pinned {
        background-image: linear-gradient(
            110deg,
            rgb(251 191 36 / 12%),
            transparent 70%
        );
    }

    /* local multi-line ellipsis (no global app.css changes) */
    .clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .clamp-9 {
        display: -webkit-box;
        -webkit-line-clamp: 9;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
</style>
