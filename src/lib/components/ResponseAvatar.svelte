<script lang="ts">
    const GUEST_PALETTE = { background: "#2b3139", highlight: "#9ba5b0", accent: "#576371" };

    const PALETTES = [
        { background: "#785a35", highlight: "#ede3a6", accent: "#cf8f48" },
        { background: "#963e57", highlight: "#ffd2aa", accent: "#ee946e" },
        { background: "#4f3d9d", highlight: "#d7c5fa", accent: "#8777df" },
        { background: "#315457", highlight: "#b7dba2", accent: "#5aa68f" },
        { background: "#3f5488", highlight: "#c2e0f4", accent: "#78a5ce" },
        { background: "#813c63", highlight: "#f4bcca", accent: "#ce77a4" },
        { background: "#5d6537", highlight: "#e5df92", accent: "#9bad69" },
    ];

    const PATTERNS = ["orbit", "fold", "petal", "wave"] as const;

    let { responseId }: { responseId?: number } = $props();

    // The independent palette and pattern cycles give each group of responses a mix that survives reloads.
    const palette = $derived(responseId === undefined ? GUEST_PALETTE : PALETTES[responseId % PALETTES.length]);
    const pattern = $derived(responseId === undefined ? "orbit" : PATTERNS[responseId % PATTERNS.length]);
</script>

<span
    class="avatar"
    aria-hidden="true"
    data-pattern={pattern}
    style:--avatar-background={palette.background}
    style:--avatar-highlight={palette.highlight}
    style:--avatar-accent={palette.accent}
></span>

<style>
    .avatar {
        display: block;
        flex: none;
        inline-size: 2.125rem;
        block-size: 2.125rem;
        border-radius: 50%;
        background-color: var(--avatar-background);
    }

    .avatar[data-pattern="orbit"] {
        background-image:
            radial-gradient(circle at 28% 28%, var(--avatar-highlight) 0 23%, transparent 25%),
            radial-gradient(ellipse at 80% 82%, var(--avatar-accent) 0 50%, transparent 52%);
    }

    .avatar[data-pattern="fold"] {
        background-image: linear-gradient(
            135deg,
            var(--avatar-background) 0 24%,
            var(--avatar-highlight) 25% 42%,
            var(--avatar-accent) 43% 70%,
            var(--avatar-background) 71%
        );
    }

    .avatar[data-pattern="petal"] {
        background-image:
            radial-gradient(ellipse at 10% 100%, var(--avatar-highlight) 0 44%, transparent 46%),
            radial-gradient(ellipse at 88% 15%, var(--avatar-accent) 0 46%, transparent 48%);
    }

    .avatar[data-pattern="wave"] {
        background-image:
            radial-gradient(ellipse at 72% -14%, var(--avatar-highlight) 0 44%, transparent 46%),
            radial-gradient(ellipse at 34% 12%, var(--avatar-accent) 0 55%, transparent 57%);
    }
</style>
