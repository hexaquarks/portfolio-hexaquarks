<script lang="ts">
    import { LinkedinSolid, GithubSolid } from "flowbite-svelte-icons";
</script>

<header>
    <!-- Profile picture -->
    <div class="w-full text-center flex flex-col items-center mb-4 mt-6">
        <img
            src="/profile-picture.jpeg"
            alt=""
            class="inline-block w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full"
        />
    </div>

    <!-- header -->
    <div class="flex flex-col items-center text-center">
        <p class="text-4xl font-bold tracking-tight">Mihail Anghelici</p>
        <p class="mt-2 text-sm uppercase tracking-widest text-zinc-400">
            personal site
        </p>
    </div>

    <div class="flex flex-row gap-3 justify-center mt-4">
        <a
            href="https://linkedin.com/in/mihail-anghelici"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
        >
            <LinkedinSolid class="w-6 h-6" />
        </a>
        <a href="https://github.com/hexaquarks" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <GithubSolid class="w-6 h-6" />
        </a>
    </div>

    <!-- intro -->
    <div
        class="mt-8 rounded-2xl border border-white/5 bg-zinc-900/40 p-6 sm:p-7"
    >
        <p class="leading-7 text-zinc-300">
            Software engineer with a BSc in Physics and Computer Science from
            McGill.
        </p>
        <p class="mt-4 leading-7 text-zinc-300">
            I’ve built and maintained production software across several
            systems, primarily in C++.
        </p>
        <p class="mt-4 leading-7 text-zinc-300">
            Outside of work, I build side projects, usually around whatever
            I’m curious about at the time. Lately that’s been developer tools,
            AI agents, and agentic engineering.
        </p>
    </div>
</header>
