import type { Project, PMeta } from "$lib/types";

/** Load, normalize, and sort projects by date desc. */
export function loadProjects(): Project[] {
    const modules = import.meta.glob("/src/lib/content/projects/*.md", { eager: true }) as Record<string, any>;

    const items: Project[] = Object.entries(modules)
        .map(([path, mod]) => {
            const slug = path.split("/").at(-1)!.replace(".md", "");
            const meta: PMeta = mod?.metadata ?? {};

            // Use cover or legacy cover_gif; normalize to /gifs/* if relative
            const rawCover = meta.cover ?? meta.cover_gif;
            const cover = rawCover ? (rawCover.startsWith("/") ? rawCover : `/gifs/${rawCover}`) : undefined;

            return { slug, ...meta, cover };
        })
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    return items;
}
