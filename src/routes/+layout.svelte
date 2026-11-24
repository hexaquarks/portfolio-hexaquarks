<script>
    import "../app.css";
    import SiteHeader from "$lib/components/SiteHeader.svelte";
    import SiteNavigation from "$lib/components/SiteNavigation.svelte";
    import { page } from "$app/state";

    let { children } = $props();
    const isArticle = $derived(page.route.id === "/blog/[slug]");
</script>

<svelte:head>
    <!-- optional font -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" />
    <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&amp;display=swap"
        rel="stylesheet"
    />
</svelte:head>

<div class="min-h-screen bg-black text-zinc-100">
    <div class="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6">
        {#if isArticle}
            <header class="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <a href="/" target="_blank" rel="noopener noreferrer" class="!text-zinc-100 font-semibold">
                    Mihail Anghelici
                </a>
                <a href="/blog" target="_blank" rel="noopener noreferrer" class="text-sm">Blog</a>
            </header>
        {:else}
            <SiteHeader />
        {/if}
        <main>
            {@render children()}
        </main>
        <footer class="mt-12 border-t border-white/10 pt-6">
            <SiteNavigation label="Footer navigation" />
        </footer>
    </div>
</div>

<style>
    /* tiny global baseline, but kept inside this component */
    :global(html, body) {
        height: 100%;
    }
    :global(body) {
        margin: 0;
        font:
            16px/1.55 Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            Segoe UI,
            Roboto,
            Helvetica,
            Arial;
        background: #0b0c0f;
        color: #e8e9ec;
    }
    @media (prefers-color-scheme: light) {
        :global(body) {
            background: #fff;
            color: #0e1014;
        }
    }
    :global(a) {
        color: #6ea8fe;
        text-decoration: none;
    }
    :global(a:hover) {
        text-decoration: underline;
    }
</style>
