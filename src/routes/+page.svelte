<script lang="ts">
    import { GithubSolid, LinkOutline } from "flowbite-svelte-icons";
    import { fade, scale } from "svelte/transition";

    // Load markdown files (mdsvex front-matter under `metadata`)
    const modules = import.meta.glob("/src/lib/content/projects/*.md", {
        eager: true,
    });

    const profilePicture = "/profile-picture.jpeg";

    type PMeta = {
        title: string;
        date?: string;
        tags?: string[];
        excerpt?: string;
        cover?: string; // 'file.png' OR '/gifs/file.gif'
        cover_gif?: string; // legacy
        repo?: string;
        site?: string;
    };

    const projects = Object.entries(modules)
        .map(([path, mod]: any) => {
            const slug = path.split("/").at(-1)!.replace(".md", "");
            const meta: PMeta = mod.metadata ?? {};
            const rawCover = meta.cover ?? meta.cover_gif;
            const cover = rawCover
                ? rawCover.startsWith("/")
                    ? rawCover
                    : `/gifs/${rawCover}`
                : undefined;
            return { slug, ...meta, cover };
        })
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    // expand state per card
    let expanded: Record<string, boolean> = {};
    const toggle = (slug: string) =>
        (expanded = { ...expanded, [slug]: !expanded[slug] });
    const descId = (slug: string) => `desc-${slug}`;

    // fullscreen preview
    let previewOpen = false;
    let previewSrc: string | null = null;
    let previewAlt = "";
    function openPreview(src: string, alt: string) {
        previewSrc = src;
        previewAlt = alt || "Preview";
        previewOpen = true;
        if (typeof document !== "undefined")
            document.body.style.overflow = "hidden";
    }
    function closePreview() {
        previewOpen = false;
        previewSrc = null;
        previewAlt = "";
        if (typeof document !== "undefined") document.body.style.overflow = "";
    }
    function onWindowKey(e: KeyboardEvent) {
        if (previewOpen && e.key === "Escape") closePreview();
    }
</script>

<svelte:window on:keydown={onWindowKey} />

<div class="min-h-screen bg-black text-zinc-100">
    <div class="mx-auto max-w-2xl px-4 pt-12 pb-20">
        <!-- Profile picture -->
        <div class="w-full text-center flex flex-col items-center mb-2 mt-2">
            <img
                src={profilePicture}
                alt=""
                class="inline-block w-16 h-16 sm:w-32 sm:h-32 object-cover rounded-full"
            />
        </div>

        <!-- header -->
        <div class="flex flex-col items-center text-center">
            <h1 class="text-4xl font-bold tracking-tight">Mihail Anghelici</h1>
            <p class="mt-2 text-sm uppercase tracking-widest text-zinc-400">
                personal site
            </p>
        </div>

        <!-- intro -->
        <div
            class="mt-10 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 shadow-lg"
        >
            <p class="leading-7 text-zinc-300">
                I’m a software engineering generalist, curious about every layer
                of the stack. I love thoughtful architecture and performance you
                can feel. I still code after hours for the joy of it. I’m a
                clean-code advocate, because empathy scales in any codebase.
            </p>
        </div>

        <!-- projects -->
        <h2 class="mt-12 text-2xl font-semibold tracking-tight">Projects</h2>
        <div class="mt-3 h-px w-full bg-white/10"></div>

        <section class="mt-6 space-y-4">
            {#each projects as p}
                <article
                    class="group rounded-2xl border border-white/10 bg-zinc-900/60 p-4 transition-all duration-200 hover:border-white/20 hover:bg-zinc-900 hover:-translate-y-0.5 hover:shadow-xl"
                >
                    <div class="flex flex-col sm:flex-row items-stretch gap-4">
                        <!-- LEFT column -->
                        <div class="min-w-0 flex-1">
                            <!-- Title row with MOBILE actions next to title -->
                            <div class="flex items-start gap-3">
                                <h3
                                    class="text-xl font-semibold leading-tight truncate flex-1"
                                >
                                    {p.title}
                                </h3>

                                <!-- mobile actions: icon + tiny label pills (visible < sm) -->
                                <div
                                    class="ml-2 flex items-center gap-2 sm:hidden"
                                >
                                    {#if p.repo}
                                        <a
                                            href={p.repo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            class="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-white/25 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                                        >
                                            <GithubSolid class="w-3.5 h-3.5" />
                                            <span>GitHub</span>
                                        </a>
                                    {/if}
                                    {#if p.site}
                                        <a
                                            href={p.site}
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

                            {#if p.date}
                                <div class="mt-0.5 text-sm text-zinc-500">
                                    {p.date}
                                </div>
                            {/if}

                            <!-- Toggle button (covers description + tags) -->
                            <button
                                type="button"
                                class="mt-2 w-full text-left appearance-none bg-transparent p-0 outline-none cursor-pointer"
                                aria-expanded={!!expanded[p.slug]}
                                aria-controls={descId(p.slug)}
                                on:click={() => toggle(p.slug)}
                            >
                                {#if p.excerpt}
                                    <div
                                        id={descId(p.slug)}
                                        class="relative overflow-hidden transition-[max-height] duration-500 ease-in-out"
                                        style:max-height={expanded[p.slug]
                                            ? "14rem"
                                            : "4.25rem"}
                                    >
                                        <p
                                            class="text-sm text-zinc-300"
                                            class:clamp-3={!expanded[p.slug]}
                                            class:clamp-9={expanded[p.slug]}
                                        >
                                            {p.excerpt}
                                        </p>
                                    </div>
                                {/if}

                                {#if p.tags?.length}
                                    <div class="mt-3 flex flex-wrap gap-2">
                                        {#each p.tags as t}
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
                        {#if p.cover}
                            <div class="sm:ml-2 w-full sm:w-44">
                                <button
                                    type="button"
                                    class="block w-full cursor-zoom-in"
                                    aria-label="Open image preview"
                                    on:click={() =>
                                        openPreview(p.cover!, p.title ?? "")}
                                >
                                    <div
                                        class="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/20"
                                    >
                                        <img
                                            src={p.cover}
                                            alt={p.title ?? ""}
                                            class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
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

                        <!-- DESKTOP actions (icon-only stack on the right) -->
                        <div
                            class="hidden sm:flex sm:flex-col sm:items-end gap-2"
                        >
                            {#if p.repo}
                                <a
                                    href={p.repo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="GitHub"
                                    class="inline-flex w-8 h-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
                                >
                                    <GithubSolid class="w-4 h-4" />
                                </a>
                            {/if}
                            {#if p.site}
                                <a
                                    href={p.site}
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
            {/each}
        </section>
    </div>
</div>

<!-- Fullscreen image preview -->
{#if previewOpen && previewSrc}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Image preview"
        on:click={closePreview}
        transition:fade={{ duration: 150 }}
    >
        <div
            class="relative max-h-[85vh] max-w-[95vw] outline-none"
            on:click|stopPropagation
            transition:scale={{ duration: 150, start: 0.98 }}
        >
            <img
                src={previewSrc}
                alt={previewAlt}
                class="max-h-[85vh] max-w-[95vw] object-contain rounded-xl shadow-2xl"
            />
            <button
                type="button"
                class="absolute -top-3 -right-3 h-9 w-9 rounded-full bg-white/90 text-black text-lg leading-none shadow hover:bg-white focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Close preview"
                on:click={closePreview}
            >
                ×
            </button>
        </div>
    </div>
{/if}

<style>
    /* multi-line ellipsis without the Tailwind line-clamp plugin */
    :global(.clamp-3) {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    :global(.clamp-9) {
        display: -webkit-box;
        -webkit-line-clamp: 9;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
</style>
