import adapter from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
    extensions: ['.svelte', '.md'],
    preprocess: [vitePreprocess(), mdsvex({ extensions: ['.md'], remarkPlugins: [remarkGfm] })],
    kit: {
        adapter: adapter({ fallback: '404.html', strict: false }),
    }
};
