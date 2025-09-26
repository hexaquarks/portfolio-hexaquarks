import adapter from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';

const config = {
    extensions: ['.svelte', '.md'],
    preprocess: [
        mdsvex({
            extensions: ['.md'],
            remarkPlugins: [remarkGfm]
        })
    ],
    kit: {
        adapter: adapter({
            strict: false
        }),
        prerender: { entries: ['*'] } // full static export
    }
};

export default config;
