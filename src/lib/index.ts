import type { Project, ProjectMetadata } from "$lib/types";
import { compareProjects } from "$lib/project-order";

function normalizeCoverPath(cover?: string): string | undefined {
    if (!cover) return undefined;
    return cover.startsWith("/gifs/") ? cover : `/gifs/${cover.replace(/^\/+/, "")}`;
}

/** Load projects with pinned entries first, respecting their configured order before dates. */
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
        .sort(compareProjects);
}
