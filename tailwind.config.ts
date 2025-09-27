/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './src/**/*.{svelte,ts,js,md}',
        'node_modules/flowbite-svelte/**/*.{html,js,svelte,ts}',
        'node_modules/flowbite/**/*.{js}'
    ],
    theme: { extend: {} },
    plugins: [
        require('@tailwindcss/typography'),
        // optional if you installed it earlier:
        // require('@tailwindcss/line-clamp'),
        require('flowbite/plugin')
    ]
};
