export type ProjectMetadata = {
    title: string;
    date?: string;
    pinned?: boolean;
    pin_order?: number;
    in_development?: boolean;
    tags?: string[];
    excerpt?: string;
    cover?: string;      // 'file.png' OR '/gifs/file.gif'
    cover_fit?: "cover" | "contain";
    cover_gif?: string;  // legacy
    repo?: string;       // GitHub URL
    site?: string;       // Live/demo URL
};

export type Project = ProjectMetadata & {
    slug: string;
    /** normalized cover path (may be undefined) */
    cover?: string;
};
