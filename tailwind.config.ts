/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{svelte,ts,js,md}'],
    theme: { extend: {} },
    plugins: [require('@tailwindcss/typography')]
};
