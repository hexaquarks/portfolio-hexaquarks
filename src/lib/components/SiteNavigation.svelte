<script lang="ts">
    import { page } from "$app/state";

    let { label }: { label: string } = $props();
    const isBlog = $derived(page.url.pathname === "/blog" || page.url.pathname.startsWith("/blog/"));
</script>

<nav aria-label={label} class="flex justify-center gap-6 text-sm">
    <a href="/" target="_blank" rel="noopener noreferrer" aria-current={!isBlog ? "page" : undefined}>Projects</a>
    <a href="/blog" target="_blank" rel="noopener noreferrer" aria-current={isBlog ? "page" : undefined}>Blog</a>
</nav>

<style>
    a {
        padding: 0.5rem 0;
        color: var(--color-zinc-400);
    }

    a[aria-current="page"] {
        color: var(--color-zinc-100);
        text-decoration: underline;
        text-underline-offset: 0.5rem;
    }

    a:hover {
        color: var(--color-zinc-100);
    }
</style>
