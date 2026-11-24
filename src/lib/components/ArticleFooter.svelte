<script lang="ts">
    let { title }: { title: string } = $props();
    let feedback = $state("");

    async function shareArticle() {
        const url = window.location.origin + window.location.pathname;
        feedback = "";

        if (navigator.share) {
            try {
                await navigator.share({ title, url });
                return;
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            feedback = "Link copied.";
        } catch {
            feedback = "Copy the address from your browser to share this post.";
        }
    }
</script>

<footer class="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-sm">
    <button
        type="button"
        class="cursor-pointer rounded-md border border-white/20 px-3 py-2 text-zinc-200 hover:border-white/50"
        onclick={shareArticle}
    >
        Share post
    </button>
    <span role="status" class="text-zinc-400">{feedback}</span>
</footer>
