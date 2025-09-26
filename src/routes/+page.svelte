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
        cover?: string; // e.g. 'chess-pace-tracker.png' OR '/gifs/ChessGame.gif'
        cover_gif?: string; // old field, still supported
        repo?: string; // GitHub URL
        site?: string; // Live/demo URL
    };

    const projects = Object.entries(modules)
        .map(([path, mod]: any) => {
            const slug = path.split("/").at(-1)!.replace(".md", "");
            const meta: PMeta = mod.metadata ?? {};

            // Use cover or cover_gif; normalize to /gifs/* if relative
            const rawCover = meta.cover ?? meta.cover_gif;
            const cover = rawCover
                ? rawCover.startsWith("/")
                    ? rawCover
                    : `/gifs/${rawCover}`
                : undefined;

            return { slug, ...meta, cover };
        })
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
</script>

<div class="min-h-screen bg-black text-zinc-100">
    <div class="mx-auto max-w-2xl px-4 pt-12 pb-20">
        <!-- Profile picture -->
        <div
            class="w-full text-center flex flex-col align-center items-center mb-2 mt-2"
        >
            <img
                src={profilePicture}
                alt={""}
                class="inline-block w-16 h-16 sm:w-32 sm:h-32 object-cover rounded-full align-middle"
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
                Hi. I’m Mihail. I build fast desktop and web things in
                C++/Rust/Python. Based in Montreal. I like performance, tooling,
                and clean UX.
            </p>
        </div>

        <!-- projects -->
        <h2 class="mt-12 text-2xl font-semibold tracking-tight">Projects</h2>
        <div class="mt-3 h-px w-full bg-white/10"></div>

        <section class="mt-6 space-y-4">
            {#each projects as p}
                <!-- static card (no whole-card link) -->
                <div
                    class="group rounded-2xl border border-white/10 bg-zinc-900/60 p-4 transition-all duration-200
                 hover:border-white/20 hover:bg-zinc-900 hover:-translate-y-0.5 hover:shadow-xl
                 focus-within:ring-2 focus-within:ring-white/20"
                >
                    <div class="flex flex-col sm:flex-row items-stretch gap-4">
                        <!-- text column -->
                        <div class="min-w-0 flex-1 flex flex-col">
                            <!-- title + actions -->
                            <div class="flex items-start gap-3">
                                <h3
                                    class="text-base font-semibold leading-tight truncate"
                                >
                                    {p.title}
                                </h3>

                                <!-- icon actions (only render if URLs exist) -->
                                <div
                                    class="ml-auto flex items-center gap-2 opacity-80 transition-opacity duration-200 group-hover:opacity-100"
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
                                            <!-- GitHub icon -->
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
                                            <!-- Link icon -->
                                            <LinkOutline />
                                        </a>
                                    {/if}
                                </div>
                            </div>

                            {#if p.excerpt}
                                <p
                                    class="mt-1 text-sm text-zinc-400 line-clamp-2"
                                >
                                    {p.excerpt}
                                </p>
                            {/if}

                            {#if p.tags?.length}
                                <div class="mt-auto pt-2 flex flex-wrap gap-2">
                                    {#each p.tags as t}
                                        <span
                                            class="rounded-full border border-white/10 px-2 py-0.5 text-xs text-zinc-300"
                                            >{t}</span
                                        >
                                    {/each}
                                </div>
                            {/if}
                        </div>

                        {#if p.cover}
                            <!-- right thumbnail -->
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
                                    <!-- subtle gradient sheen on hover -->
                                    <div
                                        class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        style="background: radial-gradient(120% 80% at 100% 0%, rgba(255,255,255,0.08), transparent 60%);"
                                    ></div>
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>
            {/each}
        </section>
    </div>
</div>
