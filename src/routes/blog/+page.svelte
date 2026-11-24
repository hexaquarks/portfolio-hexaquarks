<script lang="ts">
    import { formatPostDate } from "$lib/blog-posts";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();
</script>

<svelte:head>
    <title>Blog — Mihail Anghelici</title>
    <meta name="description" content="Notes on software, side projects, and things I’m learning along the way." />
</svelte:head>

<h1 class="mt-10 text-2xl font-semibold tracking-tight">Blog</h1>
<p class="mt-2 text-sm leading-6 text-zinc-400">
    Notes on software, side projects, and things I’m learning along the way.
</p>
<div class="mt-4 h-px w-full bg-white/10"></div>

<section class="mt-6 space-y-4" aria-label="Blog posts">
    {#each data.posts as post (post.slug)}
        <article class="rounded-2xl border border-white/15 bg-white/3 p-5 sm:p-6">
            <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
                <time datetime={post.date}>{formatPostDate(post.date)}</time>
                <span>{post.readingMinutes} min read</span>
            </div>
            <h2 class="mt-2 text-lg font-semibold tracking-tight break-words">
                <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" class="!text-zinc-100">
                    {post.title}
                </a>
            </h2>
            {#if post.excerpt}
                <p class="mt-3 text-sm leading-6 text-zinc-300">{post.excerpt}</p>
            {/if}
            <a
                href={`/blog/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                class="mt-4 inline-block text-sm"
                aria-label={`Read ${post.title}`}
            >
                Read post <span aria-hidden="true">→</span>
            </a>
        </article>
    {:else}
        <div class="rounded-2xl border border-white/15 bg-white/3 p-6 sm:p-7">
            <h2 class="text-lg font-semibold">Nothing here just yet.</h2>
            <p class="mt-2 text-sm leading-6 text-zinc-400">
                New posts will appear here. In the meantime, take a look at my
                <a href="/" target="_blank" rel="noopener noreferrer">projects</a>.
            </p>
        </div>
    {/each}
</section>
