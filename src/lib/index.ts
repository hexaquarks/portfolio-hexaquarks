import type { Project, ProjectMetadata } from "$lib/types";

function normalizeCoverPath(cover?: string): string | undefined {
    if (!cover) return undefined;
    return cover.startsWith("/gifs/") ? cover : `/gifs/${cover.replace(/^\/+/, "")}`;
}

/** Load, normalize, and sort projects by date desc. */
export function loadProjects(): Project[] {
    const projects = import.meta.glob("/src/lib/content/projects/*.md", {
        eager: true
    }) as Record<string, any>;

    return Object.entries(projects)
        .map(([path, project]) => {
            const slug = path.split("/").at(-1)!.replace(".md", "");
            const metadata: ProjectMetadata = project?.metadata ?? {};
            return {
                slug,
                ...metadata,
                cover: normalizeCoverPath(metadata.cover)
            };
        })
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
