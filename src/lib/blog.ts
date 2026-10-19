import { collectBlogPosts } from "$lib/blog-posts";

// Import only frontmatter here; article components load when their route is opened.
const metadata = import.meta.glob("/src/lib/content/blog/*.md", {
    eager: true,
    import: "metadata",
});

export const blogPosts = collectBlogPosts(metadata);
