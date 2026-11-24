<script lang="ts">
    import { MediaQuery } from "svelte/reactivity";
    import { formatPostDate } from "$lib/blog-posts";
    import ArticleComments from "$lib/components/ArticleComments.svelte";
    import ArticleFooter from "$lib/components/ArticleFooter.svelte";
    import ArticleContents from "$lib/components/ArticleContents.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();
    const desktopContents = new MediaQuery("min-width: 1280px");
    const hasSections = $derived(data.post.headings.length > 0);
    const showSectionsDisclosure = $derived(hasSections && !desktopContents.current);
</script>

<svelte:head>
    <title>{data.post.title} — Mihail Anghelici</title>
    {#if data.post.excerpt}
        <meta name="description" content={data.post.excerpt} />
    {/if}
</svelte:head>

<article class="blog-article mt-10">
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
    <header class="article-header mt-6">
        <h1>{data.post.title}</h1>
        <div class="article-meta text-zinc-400">
            <time datetime={data.post.date}>{formatPostDate(data.post.date)}</time>
            <span>{data.post.readingMinutes} min read</span>
        </div>
        {#if data.post.excerpt}
            <p class="text-zinc-400">{data.post.excerpt}</p>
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
    <ArticleComments slug={data.post.slug} />
{/key}

<style>
    .blog-article {
        --article-rule: #343434;
        --article-panel: #121212;

        max-width: 45rem;
        margin-inline: auto;
    }

    .article-navigation > a,
    .blog-prose :global(a) {
        color: var(--color-zinc-200);
        text-decoration: underline;
        text-decoration-color: var(--color-zinc-500);
        text-underline-offset: 0.2em;
    }

    .article-navigation > a:hover,
    .blog-prose :global(a:hover) {
        color: white;
        text-decoration-color: currentColor;
    }

    .article-header h1 {
        font-size: clamp(1.875rem, 5vw, 2.25rem);
        font-weight: 600;
        line-height: 1.15;
        letter-spacing: -0.025em;
        overflow-wrap: anywhere;
        text-wrap: balance;
    }

    .article-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 0.75rem;
        margin-top: 0.875rem;
        font-family: var(--font-mono);
        font-size: 0.75rem;
    }

    .article-header > p {
        margin-top: 0.875rem;
        line-height: 1.6;
        text-wrap: pretty;
    }

    .article-navigation {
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
        border: 1px solid var(--article-rule);
        border-radius: 0.375rem;
        background: var(--article-panel);
    }

    .article-body {
        position: relative;
        margin-top: 2rem;
    }

    .contents-slot {
        position: absolute;
        inset-block: 0;
        inset-inline-start: -16rem;
        width: 14rem;
    }

    .contents-slot :global(a:hover),
    .contents-slot :global(a[aria-current="location"]) {
        border-left-color: var(--color-zinc-400);
    }

    .blog-prose {
        color: var(--color-zinc-300);
        line-height: 1.75;
    }

    .blog-prose :global([id]) {
        scroll-margin-top: 2rem;
    }

    .blog-prose :global(p) {
        text-wrap: pretty;
    }

    .blog-prose :global(h2) {
        margin-top: 2.75rem;
        margin-bottom: 0.75rem;
        font-size: 1.375rem;
        font-weight: 600;
        line-height: 1.25;
        text-wrap: balance;
    }

    .blog-prose :global(pre) {
        border: 1px solid var(--article-rule);
        border-radius: 0.375rem;
        background: var(--article-panel);
    }

    .blog-prose :global(figure) {
        max-width: 600px;
        margin: 1.75rem auto;
    }

    .blog-prose :global(figure > a) {
        display: block;
    }

    .blog-prose :global(figure > a:focus-visible) {
        border-radius: 0.5rem;
    }

    .blog-prose :global(figure img) {
        width: 100%;
        margin: 0;
        border: 1px solid var(--article-rule);
        border-radius: 0.5rem;
    }

    .blog-prose :global(figcaption) {
        margin: 0.75rem 0 0;
        color: var(--color-zinc-400);
        font: 0.75rem/1.65 var(--font-mono);
    }
</style>
