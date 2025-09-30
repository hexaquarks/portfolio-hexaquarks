<script>
    let { children } = $props();
    import "../app.css";
    // export const prerender = true; // full static site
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

{@render children()}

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
