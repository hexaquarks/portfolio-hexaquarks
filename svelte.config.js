import adapter from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';

const dev = process.argv.includes('dev');

export default {
    extensions: ['.svelte', '.md'],
    preprocess: [mdsvex({ extensions: ['.md'], remarkPlugins: [remarkGfm] })],
    kit: {
        adapter: adapter({ fallback: '404.html', strict: false }),
        paths: { base: dev ? '' : '/portfolio-hexaquarks' }
    }
};
