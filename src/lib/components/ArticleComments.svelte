<script lang="ts">
    import { onMount } from "svelte";

    type CusdisWindow = Window & { CUSDIS?: { renderTo: (element: HTMLElement) => void } };

    const siteId = import.meta.env.VITE_CUSDIS_APP_ID?.trim();
    const loadTimeoutMs = 15000;
    const unavailableMessage = "Comments are currently unavailable.";

    let { slug, title }: { slug: string; title: string } = $props();
    let thread = $state<HTMLDivElement>();
    let status = $state(siteId ? "Loading comments…" : "Comments have not been enabled yet.");

    onMount(() => {
        if (!thread) {
            return;
        }

        const target = thread;
        target.dataset.pageUrl = window.location.origin + window.location.pathname;

        function showUnavailable() {
            status = unavailableMessage;
        }

        // The loader can succeed even when the comment iframe fails to start.
        const timeout = window.setTimeout(showUnavailable, loadTimeoutMs);

        function onEmbedMessage(event: MessageEvent) {
            const frame = target.querySelector("iframe");
            if (!frame || event.source !== frame.contentWindow || typeof event.data !== "string") {
                return;
            }

            try {
                const message = JSON.parse(event.data);
                if (message?.from === "cusdis" && ["onload", "resize"].includes(message.event)) {
                    window.clearTimeout(timeout);
                    status = "";
                }
            } catch {
                // Ignore messages outside the provider's JSON protocol.
            }
        }

        window.addEventListener("message", onEmbedMessage);

        const script = document.createElement("script");
        script.type = "module";
        script.src = "https://cusdis.com/js/cusdis.es.js";
        script.onerror = showUnavailable;
        script.onload = () => {
            const embed = (window as CusdisWindow).CUSDIS;
            if (!embed) {
                showUnavailable();
                return;
            }

            embed.renderTo(target);
            target.querySelector("iframe")?.setAttribute("title", "Article comments");
        };
        document.head.append(script);

        return () => {
            window.clearTimeout(timeout);
            window.removeEventListener("message", onEmbedMessage);
            script.onload = null;
            script.onerror = null;
            script.remove();
        };
    });
</script>

<section id="comments" aria-labelledby="comments-heading" class="mt-8">
    <h2 id="comments-heading" class="mb-3 text-lg font-semibold">Comments</h2>
    <p role="status" class="text-sm text-zinc-400">{status}</p>
    {#if siteId}
        <div
            bind:this={thread}
            hidden={status === unavailableMessage}
            data-host="https://cusdis.com"
            data-app-id={siteId}
            data-page-id={slug}
            data-page-title={title}
            data-theme="dark"
        ></div>
    {/if}
</section>
