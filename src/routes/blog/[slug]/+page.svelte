<script lang="ts">
    import { formatPostDate } from "$lib/blog-posts";
    import ArticleContents from "$lib/components/ArticleContents.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();
</script>

<svelte:head>
    <title>{data.post.title} · Mihail Anghelici</title>
    {#if data.post.excerpt}
        <meta name="description" content={data.post.excerpt} />
    {/if}
</svelte:head>

<article class="mt-10">
    <a href="/blog" class="text-sm">← All posts</a>
    <header class="mt-6 border-b border-white/10 pb-6">
        <time datetime={data.post.date} class="text-sm text-zinc-400">{formatPostDate(data.post.date)}</time>
        <span class="text-sm text-zinc-400"> · {data.post.readingMinutes} min read</span>
        <h1 class="mt-3 text-3xl font-bold leading-tight tracking-tight break-words sm:text-4xl">
            {data.post.title}
        </h1>
        {#if data.post.excerpt}
            <p class="mt-4 leading-7 text-zinc-400">{data.post.excerpt}</p>
        {/if}
    </header>
    <div class="article-body">
        {#key data.post.slug}
            {#if data.post.headings.length}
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
