<script lang="ts">
    import { onMount } from "svelte";
    import type { ArticleHeading } from "$lib/blog-posts";

    let { headings, compact = false }: {
        headings: ArticleHeading[];
        compact?: boolean;
    } = $props();
    let activeId = $state("");
    const baseLevel = $derived(Math.min(...headings.map((heading) => heading.level)));

    function selectSection(event: MouseEvent, id: string) {
        const usesModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

        if (event.defaultPrevented || event.button !== 0 || usesModifier) {
            return;
        }

        const link = event.currentTarget;
        const disclosure = compact && link instanceof HTMLElement ? link.closest("details") : null;

        if (disclosure) {
            disclosure.open = false;
        }

        document.getElementById(id)?.focus({ preventScroll: true });
    }

    onMount(() => {
        const SECTION_ACTIVATION_OFFSET_PX = 160;
        const PAGE_BOTTOM_TOLERANCE_PX = 2;
        const elements = headings.map(({ id }) => document.getElementById(id));
        let animationFrame = 0;

        function updateActiveSection() {
            animationFrame = 0;
            let currentId = headings[0]?.id ?? "";

            for (const element of elements) {
                if (element && element.getBoundingClientRect().top <= SECTION_ACTIVATION_OFFSET_PX) {
                    currentId = element.id;
                }
            }

            const atPageBottom = window.scrollY + window.innerHeight
                >= document.documentElement.scrollHeight - PAGE_BOTTOM_TOLERANCE_PX;

            if (atPageBottom) {
                currentId = headings.at(-1)?.id ?? currentId;
            }

            activeId = currentId;
        }

        function scheduleUpdate() {
            if (!animationFrame) {
                animationFrame = requestAnimationFrame(updateActiveSection);
            }
        }

        updateActiveSection();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);

        return () => {
            cancelAnimationFrame(animationFrame);
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
        };
    });
</script>

<nav aria-label="Article contents" class:compact>
    {#if !compact}
        <p class="mb-3 text-sm font-semibold text-zinc-200">Contents</p>
    {/if}
    <ol>
        {#each headings as heading (heading.id)}
            <li>
                <a
                    href={`#${heading.id}`}
                    onclick={(event) => selectSection(event, heading.id)}
                    aria-current={activeId === heading.id ? "location" : undefined}
                    style:padding-left={`${0.875 + (heading.level - baseLevel) * 0.75}rem`}
                >
                    {heading.title}
                </a>
            </li>
        {/each}
    </ol>
</nav>

<style>
    nav {
        max-height: calc(100vh - 4rem);
        overflow-y: auto;
    }

    a {
        display: block;
        padding: 0.4rem 0.5rem;
        border-left: 1px solid rgb(255 255 255 / 15%);
        color: var(--color-zinc-400);
        font-size: 0.8125rem;
        line-height: 1.5;
        overflow-wrap: anywhere;
    }

    a:hover,
    a[aria-current="location"] {
        color: var(--color-zinc-100);
        border-left-color: #6ea8fe;
        text-decoration: none;
    }

    a[aria-current="location"] {
        font-weight: 600;
    }

    a:focus-visible {
        outline-offset: -2px;
    }

    .compact a {
        border-left: 0;
    }

    @media (min-width: 1280px) {
        nav:not(.compact) {
            position: sticky;
            top: 2rem;
        }
    }
</style>
