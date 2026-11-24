<script lang="ts">
    import { blogPosts } from "$lib/blog";
    import { formatPostDate } from "$lib/blog-posts";

    const RECENT_POST_LIMIT = 2;
    const recentPosts = blogPosts.slice(0, RECENT_POST_LIMIT);
</script>

<section class="mt-10" aria-labelledby="recent-posts-heading">
    <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="recent-posts-heading" class="text-2xl font-semibold tracking-tight">Recent Posts</h2>
        <a href="/blog" target="_blank" rel="noopener noreferrer" class="text-sm">
            View all posts <span aria-hidden="true">→</span>
        </a>
    </div>
    <div class="mt-2 h-px w-full bg-white/10"></div>

    <div class="mt-6 space-y-4">
        {#each recentPosts as post (post.slug)}
            <article>
                <a class="post-link" href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                    <h3>{post.title}</h3>
                    <div class="post-meta">
                        <time datetime={post.date}>{formatPostDate(post.date)}</time>
                        <span>{post.readingMinutes} min read</span>
                    </div>
                    {#if post.excerpt}
                        <p class="excerpt">{post.excerpt}</p>
                    {/if}
                    <span class="read-post">Read post <span aria-hidden="true">→</span></span>
                </a>
            </article>
        {:else}
            <div class="empty-state">
                <p class="font-medium text-zinc-200">The first post is still to come.</p>
                <p class="mt-2 text-sm leading-6 text-zinc-400">
                    When it’s published, you’ll find it here alongside the latest writing.
                </p>
            </div>
        {/each}
    </div>
</section>

<style>
    .post-link,
    .empty-state {
        display: block;
        padding: 1.25rem;
        border: 1px solid rgb(255 255 255 / 16%);
        border-radius: 0.875rem;
        background: rgb(255 255 255 / 3%);
        color: var(--color-zinc-100);
    }

    .post-link:hover,
    .post-link:focus-visible {
        background: rgb(255 255 255 / 5%);
        text-decoration: none;
    }

    .post-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 0.75rem;
        margin-top: 0.25rem;
        color: var(--color-zinc-500);
        font-size: 0.75rem;
    }

    h3 {
        font-size: 1.125rem;
        font-weight: 600;
        letter-spacing: -0.025em;
        overflow-wrap: anywhere;
    }

    .excerpt {
        margin-top: 0.75rem;
        color: var(--color-zinc-300);
        font-size: 0.875rem;
        line-height: 1.6;
        overflow-wrap: anywhere;
    }

    .read-post {
        display: inline-block;
        margin-top: 0.875rem;
        color: var(--color-zinc-400);
        font-size: 0.75rem;
    }

    .post-link:hover .read-post {
        color: var(--color-zinc-100);
    }
</style>
