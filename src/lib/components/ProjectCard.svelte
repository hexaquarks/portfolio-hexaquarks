<script lang="ts">
    import { GithubSolid, LinkOutline, ThumbtackSolid } from "flowbite-svelte-icons";
    import { createEventDispatcher } from "svelte";
    import type { Project } from "$lib/types";

    export let project: Project;

    let expanded = false;
    let descriptionOverflows = false;

    const dispatch = createEventDispatcher<{
        preview: { src: string; alt: string };
    }>();

    function observeDescription(element: HTMLElement) {
        const observer = new ResizeObserver(() => {
            // Keep the collapse button available while the full description is visible.
            if (!expanded) {
                descriptionOverflows = element.scrollHeight > element.clientHeight;
            }
        });

        observer.observe(element);

        return {
            destroy() {
                observer.disconnect();
            },
        };
    }

    function openPreview() {
        if (project.cover) {
            dispatch("preview", {
                src: project.cover,
                alt: project.title,
            });
        }
    }
</script>

<article class="project-card" class:pinned={project.pinned === true}>
    <div class="project-content">
        <div class="project-heading">
            <h3>{project.title}</h3>

            {#if project.pinned === true}
                <span class="pinned-label">
                    <ThumbtackSolid class="h-3 w-3" aria-hidden="true" />
                    Pinned
                </span>
            {/if}
            {#if project.in_development}
                <span class="development-label">In Development</span>
            {/if}

            <div class="project-links">
                {#if project.repo}
                    <a href={project.repo} target="_blank" rel="noopener noreferrer">
                        <GithubSolid class="h-3.5 w-3.5" aria-hidden="true" />
                        GitHub
                    </a>
                {/if}
                {#if project.site}
                    <a href={project.site} target="_blank" rel="noopener noreferrer">
                        <LinkOutline class="h-3.5 w-3.5" aria-hidden="true" />
                        Live
                    </a>
                {/if}
            </div>
        </div>

        {#if project.date}
            <div class="project-date">{project.date.split("-").slice(0, 2).join("-")}</div>
        {/if}

        {#if project.excerpt}
            <p
                id={`desc-${project.slug}`}
                class="project-description"
                class:collapsed={!expanded}
                use:observeDescription
            >
                {project.excerpt}
            </p>
            {#if descriptionOverflows}
                <button
                    type="button"
                    class="description-toggle"
                    aria-label={`${expanded ? "Less" : "More"} about ${project.title}`}
                    aria-expanded={expanded}
                    aria-controls={`desc-${project.slug}`}
                    on:click={() => (expanded = !expanded)}
                >
                    {expanded ? "Less" : "More"}
                </button>
            {/if}
        {/if}

        {#if project.tags?.length}
            <ul class="technologies" aria-label="Technologies">
                {#each project.tags as technology}
                    <li>{technology}</li>
                {/each}
            </ul>
        {/if}
    </div>

    {#if project.cover}
        <button
            type="button"
            class="project-preview"
            aria-label={`Preview ${project.title}`}
            on:click={openPreview}
        >
            <img
                src={project.cover}
                alt={project.title}
                class:contain={project.cover_fit === "contain"}
                loading="lazy"
            />
        </button>
    {/if}
</article>

<style>
    .project-card {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: 1.5rem;
        padding: 1.25rem;
        border: 1px solid rgb(255 255 255 / 16%);
        border-radius: 0.875rem;
        background: rgb(255 255 255 / 3%);
    }

    .project-card.pinned {
        border-color: rgb(252 211 77 / 26%);
        background: rgb(252 211 77 / 5%);
    }

    .project-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.75rem;
    }

    h3 {
        font-size: 1.125rem;
        font-weight: 600;
        letter-spacing: -0.025em;
        overflow-wrap: anywhere;
    }

    .pinned-label,
    .development-label {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.1875rem 0.45rem;
        border-radius: 0.3rem;
        font-size: 0.7rem;
        font-weight: 600;
        line-height: 1rem;
    }

    .pinned-label {
        background: var(--color-amber-300);
        color: var(--color-zinc-950);
    }

    .development-label {
        background: rgb(125 211 252 / 12%);
        color: var(--color-sky-300);
    }

    .project-date {
        margin-top: 0.25rem;
        color: var(--color-zinc-500);
        font-size: 0.75rem;
    }

    .project-description {
        margin-top: 0.75rem;
        color: var(--color-zinc-300);
        font-size: 0.875rem;
        line-height: 1.6;
    }

    .collapsed {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .description-toggle {
        margin-top: 0.3rem;
        color: var(--color-zinc-300);
        font-size: 0.75rem;
        cursor: pointer;
    }

    .technologies {
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem;
        margin-top: 0.875rem;
    }

    .technologies li {
        padding: 0.15rem 0.5rem;
        border-radius: 0.375rem;
        background: rgb(255 255 255 / 5%);
        color: var(--color-zinc-300);
        font-size: 0.7rem;
    }

    .project-links {
        margin-left: auto;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem;
    }

    .project-links a {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        color: var(--color-zinc-300);
        font-size: 0.75rem;
    }

    .project-links a:hover,
    .description-toggle:hover {
        color: var(--color-zinc-100);
    }

    .project-preview {
        width: 100%;
        aspect-ratio: 4 / 3;
        overflow: hidden;
        border-radius: 0.5rem;
        background: rgb(0 0 0 / 20%);
        cursor: zoom-in;
    }

    .project-preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .project-preview img.contain {
        object-fit: contain;
    }

    a:focus-visible,
    button:focus-visible {
        outline: 2px solid var(--color-zinc-400);
        outline-offset: 4px;
    }

    @media (min-width: 640px) {
        .project-card {
            grid-template-columns: minmax(0, 1fr) 14rem;
        }
    }
</style>
