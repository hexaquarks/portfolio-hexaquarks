<script lang="ts">
    import { MediaQuery } from "svelte/reactivity";
    import { formatPostDate } from "$lib/blog-posts";
    import ArticleComments from "$lib/components/ArticleComments.svelte";
    import ArticleFooter from "$lib/components/ArticleFooter.svelte";
    import ArticleContents from "$lib/components/ArticleContents.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();
    const desktopContents = new MediaQuery("min-width: 1280px");
    const isNotebook = $derived(data.post.slug === "trying-to-parallelize-myself");
    const hasSections = $derived(data.post.headings.length > 0);
    const showSectionsDisclosure = $derived(isNotebook && hasSections && !desktopContents.current);
</script>

<svelte:head>
    <title>{data.post.title} — Mihail Anghelici</title>
    {#if data.post.excerpt}
        <meta name="description" content={data.post.excerpt} />
    {/if}
</svelte:head>

{#snippet postMetadata()}
    <div class="article-meta text-sm text-zinc-400">
        <time datetime={data.post.date}>{formatPostDate(data.post.date)}</time>
        <span>{data.post.readingMinutes} min read</span>
    </div>
{/snippet}

<article class="mt-10" class:notebook={isNotebook}>
    <div class="article-navigation">
        <a href="/blog" target="_blank" rel="noopener noreferrer" class="text-sm">← All posts</a>
        {#if showSectionsDisclosure}
            <details class="sections-disclosure">
                <summary>Sections</summary>
                <div class="sections-panel">
                    <ArticleContents headings={data.post.headings} compact />
                </div>
            </details>
        {/if}
    </div>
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
            {#if hasSections && !showSectionsDisclosure}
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

{#key data.post.slug}
    <ArticleFooter title={data.post.title} />
    <ArticleComments slug={data.post.slug} title={data.post.title} />
{/key}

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

    .article-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 0.75rem;
    }

    .notebook {
        --notebook-rule: #343434;
        --notebook-panel: #121212;

        max-width: 45rem;
        margin-inline: auto;
    }

    .notebook .article-navigation > a,
    .notebook .blog-prose :global(a) {
        color: var(--color-zinc-200);
        text-decoration: underline;
        text-decoration-color: var(--color-zinc-500);
        text-underline-offset: 0.2em;
    }

    .notebook .article-navigation > a:hover,
    .notebook .blog-prose :global(a:hover) {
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

    .notebook .article-navigation {
        display: flex;
        align-items: center;
        gap: 1rem;
        min-height: 2rem;
    }

    .sections-disclosure {
        position: relative;
    }

    .sections-disclosure summary {
        padding-block: 0.375rem;
        color: var(--color-zinc-200);
        font-size: 0.875rem;
        cursor: pointer;
    }

    .sections-disclosure summary:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 4px;
    }

    .sections-panel {
        position: absolute;
        z-index: 1;
        inset-block-start: calc(100% + 0.25rem);
        inset-inline-start: 0;
        inline-size: max-content;
        max-inline-size: min(14rem, calc(100vw - 8rem));
        padding: 0.25rem;
        border: 1px solid var(--notebook-rule);
        border-radius: 0.375rem;
        background: var(--notebook-panel);
    }

    .notebook .contents-slot :global(a:hover),
    .notebook .contents-slot :global(a[aria-current="location"]) {
        border-left-color: var(--color-zinc-400);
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
    }

    .notebook .blog-prose :global(figure > a) {
        display: block;
    }

    .notebook .blog-prose :global(figure > a:focus-visible) {
        border-radius: 0.5rem;
    }

    .notebook .blog-prose :global(figure img) {
        width: 100%;
        margin: 0;
        border: 1px solid var(--notebook-rule);
        border-radius: 0.5rem;
    }

    .notebook .blog-prose :global(figcaption) {
        margin: 0.75rem 0 0;
        color: var(--color-zinc-400);
        font: 0.75rem/1.65 var(--font-mono);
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
