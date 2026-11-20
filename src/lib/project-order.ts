import type { ProjectMetadata } from "./types";

export function compareProjects(a: ProjectMetadata, b: ProjectMetadata): number {
    const pinnedGroupOrder = Number(b.pinned === true) - Number(a.pinned === true);

    if (pinnedGroupOrder !== 0) {
        return pinnedGroupOrder;
    }

    if (a.pinned === true && b.pinned === true) {
        const firstPinOrder = a.pin_order ?? Number.MAX_SAFE_INTEGER;
        const secondPinOrder = b.pin_order ?? Number.MAX_SAFE_INTEGER;

        if (firstPinOrder !== secondPinOrder) {
            return firstPinOrder - secondPinOrder;
        }
    }

    return (b.date || "").localeCompare(a.date || "");
}
