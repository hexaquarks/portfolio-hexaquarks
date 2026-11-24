<script lang="ts">
    import { formatPostDate } from "$lib/blog-posts";
    import ArticleContents from "$lib/components/ArticleContents.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();
    const isNotebook = $derived(data.post.slug === "trying-to-parallelize-myself");
</script>

<svelte:head>
    <title>{data.post.title} · Mihail Anghelici</title>
    {#if data.post.excerpt}
        <meta name="description" content={data.post.excerpt} />
    {/if}
</svelte:head>

{#snippet postMetadata()}
    <div class="article-meta text-sm text-zinc-400">
        <time datetime={data.post.date}>{formatPostDate(data.post.date)}</time>
        <span> · {data.post.readingMinutes} min read</span>
    </div>
{/snippet}

<article class="mt-10" class:notebook={isNotebook}>
    <a href="/blog" class="text-sm">← All posts</a>
    <header class="mt-6 border-b border-white/10 pb-6">
        {#if !isNotebook}
            {@render postMetadata()}
        {/if}
        <h1 class="mt-3 text-3xl font-bold leading-tight tracking-tight break-words sm:text-4xl">
            {data.post.title}
        </h1>
        {#if isNotebook}
            {@render postMetadata()}
        {/if}
        {#if data.post.excerpt}
            <p class="mt-4 leading-7 text-zinc-400">{data.post.excerpt}</p>
        {/if}
    </header>
    <div class="article-body">
        {#key data.post.slug}
            {#if data.post.headings.length && isNotebook}
                <details class="notebook-contents">
                    <summary>Contents</summary>
                    <ArticleContents headings={data.post.headings} compact />
                </details>
            {:else if data.post.headings.length}
                <aside class="contents-slot">
                    <ArticleContents headings={data.post.headings} />
                </aside>
            {/if}
            <div class="blog-prose prose prose-invert max-w-none">
                <data.Article />
            </div>
        {/key}
    </div>
</article>

<style>
    .article-body {
        position: relative;
        margin-top: 2rem;
    }

    .contents-slot {
        margin-bottom: 2rem;
    }

    .blog-prose :global([id]) {
        scroll-margin-top: 2rem;
    }

    .notebook {
        --notebook-rule: #343434;
        --notebook-panel: #121212;

        max-width: 41rem;
        margin-inline: auto;
    }

    .notebook :global(a) {
        color: var(--color-zinc-200);
        text-decoration: underline;
        text-decoration-color: var(--color-zinc-500);
        text-underline-offset: 0.2em;
    }

    .notebook :global(a:hover) {
        color: white;
        text-decoration-color: currentColor;
    }

    .notebook header {
        border: 0;
        padding-bottom: 0;
    }

    .notebook h1 {
        margin-top: 0;
        font-size: clamp(1.875rem, 5vw, 2.25rem);
        font-weight: 600;
        line-height: 1.15;
        text-wrap: balance;
    }

    .notebook .article-meta {
        margin-top: 0.875rem;
        font-family: var(--font-mono);
        font-size: 0.75rem;
    }

    .notebook header > p {
        margin-top: 0.875rem;
        line-height: 1.6;
        text-wrap: pretty;
    }

    .notebook-contents {
        margin-bottom: 1.75rem;
        border-block: 1px solid var(--notebook-rule);
    }

    .notebook-contents summary {
        align-content: center;
        min-height: 2.75rem;
        padding-inline: 0.5rem;
        color: var(--color-zinc-300);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
    }

    .notebook-contents summary:hover {
        color: white;
    }

    .notebook-contents summary:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -2px;
    }

    .notebook .blog-prose {
        color: var(--color-zinc-300);
        line-height: 1.75;
    }

    .notebook .blog-prose :global(p) {
        text-wrap: pretty;
    }

    .notebook .blog-prose :global(h2) {
        margin-top: 2.75rem;
        margin-bottom: 0.75rem;
        font-size: 1.375rem;
        font-weight: 600;
        line-height: 1.25;
        text-wrap: balance;
    }

    .notebook .blog-prose :global(pre) {
        border: 1px solid var(--notebook-rule);
        border-radius: 0.375rem;
        background: var(--notebook-panel);
    }

    .notebook .blog-prose :global(figure) {
        max-width: 600px;
        margin: 1.75rem auto;
        overflow: hidden;
        border: 1px solid var(--notebook-rule);
        border-radius: 0.5rem;
        background: var(--notebook-panel);
    }

    .notebook .blog-prose :global(figure > a) {
        display: block;
    }

    .notebook .blog-prose :global(figure > a:focus-visible) {
        outline-offset: -4px;
    }

    .notebook .blog-prose :global(figure img) {
        width: 100%;
        margin: 0;
        border-radius: 0;
    }

    .notebook .blog-prose :global(figcaption) {
        margin: 0;
        padding: 0.625rem 0.875rem;
        border-top: 1px solid var(--notebook-rule);
        color: var(--color-zinc-400);
        font: 0.75rem/1.65 var(--font-mono);
    }

    .notebook .blog-prose :global(.figure-number) {
        margin-inline-end: 0.5em;
        color: var(--color-zinc-200);
        white-space: nowrap;
    }

    @media (min-width: 1280px) {
        .contents-slot {
            position: absolute;
            top: 0;
            bottom: 0;
            left: -16rem;
            width: 14rem;
            margin-bottom: 0;
        }
    }
</style>
