import { error } from "@sveltejs/kit";
import type { Component } from "svelte";
import { blogPosts } from "$lib/blog";
import type { EntryGenerator, PageLoad } from "./$types";

const articles = import.meta.glob<{ default: Component }>("/src/lib/content/blog/*.md");

// With no posts yet, keep this route available only to return a normal 404.
export const prerender = blogPosts.length > 0;
export const entries: EntryGenerator = () => blogPosts.map(({ slug }) => ({ slug }));

export const load: PageLoad = async ({ params }) => {
    const post = blogPosts.find(({ slug }) => slug === params.slug);
    const loadArticle = articles[`/src/lib/content/blog/${params.slug}.md`];

    if (!post || !loadArticle) {
        error(404, "Post not found");
    }

    const article = await loadArticle();

    return { post, Article: article.default };
};
