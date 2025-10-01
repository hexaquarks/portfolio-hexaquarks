import adapter from '@sveltejs/adapter-vercel';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
    extensions: ['.svelte', '.md'],
    preprocess: [vitePreprocess(), mdsvex({ extensions: ['.md'], remarkPlugins: [remarkGfm] })],
    kit: {
        // Zero config adapter for verceZero config adapter for vercel
        adapter: adapter(),
    }
};
