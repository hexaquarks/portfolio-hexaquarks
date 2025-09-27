<script lang="ts">
    import { GithubSolid, LinkOutline } from "flowbite-svelte-icons";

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
        repo?: string; // GitHub URL
        site?: string; // Live/demo URL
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

    // accessible expand state per card
    let expanded: Record<string, boolean> = {};
    const toggle = (slug: string) =>
        (expanded = { ...expanded, [slug]: !expanded[slug] });

    const descId = (slug: string) => `desc-${slug}`;
</script>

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
                can feel. I still code after hours for the joy of it. I'm a
                clean code adocate, because empathy scales well in any code
                base.
            </p>
        </div>

        <!-- projects -->
        <h2 class="mt-12 text-2xl font-semibold tracking-tight">Projects</h2>
        <div class="mt-3 h-px w-full bg-white/10"></div>

        <section class="mt-6 space-y-4">
            {#each projects as p}
                <article
                    class="group rounded-2xl border border-white/10 bg-zinc-900/60 p-4 transition-all duration-200
                 hover:border-white/20 hover:bg-zinc-900 hover:-translate-y-0.5 hover:shadow-xl"
                >
                    <div class="flex flex-col sm:flex-row items-stretch gap-4">
                        <!-- LEFT: toggle button covers title/date/desc/tags -->
                        <div class="min-w-0 flex-1">
                            <button
                                type="button"
                                class="w-full text-left appearance-none bg-transparent p-0 outline-none cursor-pointer"
                                aria-expanded={!!expanded[p.slug]}
                                aria-controls={descId(p.slug)}
                                on:click={() => toggle(p.slug)}
                            >
                                <div class="flex items-start gap-3">
                                    <h3
                                        class="text-base font-semibold leading-tight truncate"
                                    >
                                        {p.title}
                                    </h3>
                                </div>

                                {#if p.date}
                                    <div class="mt-0.5 text-xs text-zinc-500">
                                        {p.date}
                                    </div>
                                {/if}

                                {#if p.excerpt}
                                    <div
                                        id={descId(p.slug)}
                                        class="mt-2 relative overflow-hidden transition-[max-height] duration-500 ease-in-out"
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

                        <!-- RIGHT: thumbnail (not part of toggle) -->
                        {#if p.cover}
                            <div class="sm:ml-2 w-full sm:w-44">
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
                                    ></div>
                                </div>
                            </div>
                        {/if}

                        <!-- ACTIONS -->
                        <div
                            class="sm:ml-0 flex items-start gap-2 sm:flex-col sm:items-end"
                        >
                            {#if p.repo}
                                <a
                                    href={p.repo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="GitHub"
                                    class="inline-flex w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5
                         px-1 py-1 text-xs text-zinc-200 transition
                         hover:border-white/20 hover:bg-white/10 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-white/20"
                                >
                                    <GithubSolid />
                                </a>
                            {/if}

                            {#if p.site}
                                <a
                                    href={p.site}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open project"
                                    class="inline-flex w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5
                         px-1 py-1 text-xs text-zinc-200 transition
                         hover:border-white/20 hover:bg-white/10 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-white/20"
                                >
                                    <LinkOutline />
                                </a>
                            {/if}
                        </div>
                    </div>
                </article>
            {/each}
        </section>
    </div>
</div>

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
