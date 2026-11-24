<script lang="ts">
    import { onMount } from "svelte";

    type IssoWidget = {
        init: () => void;
        fetchComments: () => void;
    };

    const localEndpoint = import.meta.env.DEV ? "http://127.0.0.1:8087" : "";
    const endpoint = (import.meta.env.VITE_ISSO_URL?.trim() || localEndpoint).replace(/\/$/, "");
    const loadTimeoutMs = 15000;

    let { slug, title }: { slug: string; title: string } = $props();
    let status = $state(endpoint ? "Loading comments…" : "Comments have not been enabled yet.");

    onMount(() => {
        if (!endpoint) {
            return;
        }

        function showUnavailable() {
            status = "Comments are currently unavailable.";
        }

        const timeout = window.setTimeout(showUnavailable, loadTimeoutMs);
        const widget = (window as Window & { Isso?: IssoWidget }).Isso;

        // The first script initializes itself. Later article visits need a fresh thread.
        if (widget) {
            widget.init();
            widget.fetchComments();
            return () => window.clearTimeout(timeout);
        }

        const script = document.createElement("script");
        script.src = endpoint + "/js/embed.min.js";
        script.dataset.isso = endpoint;
        script.onerror = showUnavailable;
        document.head.append(script);

        return () => {
            window.clearTimeout(timeout);
            script.onerror = null;
            script.remove();
        };
    });
</script>

<section id="comments" aria-labelledby="comments-heading" class="mt-8">
    <h2 id="comments-heading" class="mb-3 text-lg font-semibold">Comments</h2>
    <p role="status" class="text-sm text-zinc-400">{status}</p>
    {#if endpoint}
        <div id="isso-thread" data-isso-id={'/blog/' + slug} data-title={title}></div>
    {/if}
</section>

<style>
    #comments:has(:global(.isso-postbox)) [role="status"] {
        display: none;
    }

    #isso-thread {
        color-scheme: dark;
        --isso-primary-text-color: #e4e4e7;
        --isso-secondary-text-color: #a1a1aa;
        --isso-input-background-color: #18181b;
        --isso-button-background-color: #27272a;
        --isso-button-hover-background-color: #3f3f46;
        --isso-button-active-background-color: #52525b;
        --isso-border: 1px solid #52525b;
        --isso-button-border: var(--isso-border);
        --isso-preview-border-color: #52525b;
        --isso-preview-background: #18181b;
        --isso-link-hover-color: white;
        --isso-comment-divider-color: #3f3f46;
    }
</style>
