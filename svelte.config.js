import adapter from '@sveltejs/adapter-vercel';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import rehypeNewTabLinks from './src/lib/rehype-new-tab-links.js';
import remarkArticle from './src/lib/remark-article.js';

export default {
    extensions: ['.svelte', '.md'],
    preprocess: [
        vitePreprocess(),
        mdsvex({
            extensions: ['.md'],
            remarkPlugins: [remarkGfm, remarkArticle],
            rehypePlugins: [rehypeNewTabLinks],
        }),
    ],
    kit: {
        // Zero config adapter for verceZero config adapter for vercel
        adapter: adapter(),
    }
};
