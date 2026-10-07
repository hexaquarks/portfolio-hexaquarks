import type { ProjectMetadata } from "./types";

export function compareProjects(a: ProjectMetadata, b: ProjectMetadata): number {
    const pinOrder = Number(b.pinned === true) - Number(a.pinned === true);

    return pinOrder || (b.date || "").localeCompare(a.date || "");
}
