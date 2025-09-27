<script lang="ts">
    import { fade, scale } from "svelte/transition";
    import { createEventDispatcher, onMount } from "svelte";

    export let open = false;
    export let src: string | null = null;
    export let alt = "";

    const dispatch = createEventDispatcher<{ close: void }>();

    function close() {
        dispatch("close");
    }

    function onKey(e: KeyboardEvent) {
        if (open && e.key === "Escape") close();
    }

    // lock scroll when open; listen for Esc
    onMount(() => {
        const handler = (e: KeyboardEvent) => onKey(e);
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    });

    $: {
        if (typeof document !== "undefined") {
            document.body.style.overflow = open ? "hidden" : "";
        }
    }
</script>

{#if open && src}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Image preview"
        transition:fade={{ duration: 150 }}
        on:click={close}
    >
        <div
            class="relative max-h-[85vh] max-w-[95vw] outline-none"
            on:click|stopPropagation
            transition:scale={{ duration: 150, start: 0.98 }}
        >
            <img
                {src}
                alt={alt || "Preview"}
                class="max-h-[85vh] max-w-[95vw] object-contain rounded-xl shadow-2xl"
            />
            <button
                type="button"
                class="absolute -top-3 -right-3 h-9 w-9 rounded-full bg-white/90 text-black text-lg leading-none shadow hover:bg-white focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Close preview"
                on:click={close}
            >
                ×
            </button>
        </div>
    </div>
{/if}
