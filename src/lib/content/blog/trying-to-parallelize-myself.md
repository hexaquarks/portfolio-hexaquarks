---
title: "I'm trying to parallelize myself"
date: "2026-11-23"
excerpt: "A few coding agents, a terminal multiplexer, and my ongoing attempt to keep several ideas moving at once."
---

In [my last post](/blog/yes-i-really-love-coding-agents), I was already having a lot of fun with coding agents scattered across terminal windows. A friend introduced me to [Herdr](https://github.com/herdrdev/herdr), a multiplexer for coding agents, and I went a little further down that rabbit hole.

<img
  src="/images/blog/parallel-agents-hero.webp"
  alt="A line of identical white figures seen from behind, each emerging from the one before it."
  width="600"
  style="display: block; max-width: 100%; height: auto; margin-inline: auto;"
/>

What fascinates me most about working with coding agents is the feeling of parallelizing myself by having agents work on multiple tasks and projects at once. I've been exploring this lately and refining my work environment to accommodate this new way of producing software.

My current terminal stack is [Ghostty](https://ghostty.org/) → [tmux](https://github.com/tmux/tmux) → [Herdr](https://herdr.dev/).

## Where all the agents go

I have **one orchestrator per repo**. That's the agent I talk to when I'm deciding what to work on. It hands off tasks to agents in child workspaces, each with its own Git worktree and branch. This way I can have `N` agents changing the same repo in parallel without touching one another's checkouts.

Here's what a couple of my projects look like in Herdr.

```text
Herdr
├── Lounge
├── project-1
│   ├── feature-a
│   └── feature-b
└── project-2
    ├── feature-c
    └── feature-d
```

The __Lounge__ is where I go when I have ideas or concerns and want to chat with different AIs about them. Once an idea turns into a feature or project, I can go back to my active workspaces and keep developing it.

## Three panes per feature

I keep the same three-pane layout across worktrees. For UI work, I ask the agent to generate a collage demonstrating the new feature. I can glance at the collage to see what's going on when I'm switching contexts a lot. I also point [terminal-browser](https://github.com/zenbu-labs/terminal-browser) at a localhost preview of the current feature in case I want to take a look at the whole site.

<figure style="max-width: 600px; margin-inline: auto;">
  <a href="/images/blog/parallel-agents-workspace.webp">
    <img
      src="/images/blog/parallel-agents-workspace.webp"
      alt="Herdr marks the coding agent A, the project card collage B, and the live portfolio preview C."
      width="600"
    />
  </a>
  <figcaption>
    <ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0" aria-label="Screenshot key">
      <li class="m-0 p-0"><strong class="text-red-300">A</strong> Coding agent</li>
      <li class="m-0 p-0"><strong class="text-red-300">B</strong> Screenshot collage</li>
      <li class="m-0 p-0"><strong class="text-red-300">C</strong> Localhost in the terminal browser</li>
    </ul>
    <p class="mb-0 mt-2">
      The collage shows my portfolio's project cards at desktop and mobile widths. In the sidebar, five agents are
      reviewing changes to one of my projects, and two more are working on another project's PDF zoom and chat
      selection features.
    </p>
  </figcaption>
</figure>

If I want a closer look, I focus the browser or the collage and hit <kbd>Prefix</kbd>, then <kbd>z</kbd>. The same shortcut brings the split back.

<figure style="max-width: 600px; margin-inline: auto;">
  <a href="/images/blog/parallel-agents-zoom.webp">
    <img
      src="/images/blog/parallel-agents-zoom.webp"
      alt="The portfolio's Recent Projects section in a zoomed terminal browser pane."
      width="600"
    />
  </a>
  <figcaption>The same project cards with the terminal browser pane zoomed.</figcaption>
</figure>

For non-UI work, the agent and collage stay in the same spots. I open Neovim in the bottom-right pane so I can read the diff or get into the code myself when need be.

<figure style="max-width: 600px; margin-inline: auto;">
  <a href="/images/blog/parallel-agents-neovim.webp">
    <img
      src="/images/blog/parallel-agents-neovim.webp"
      alt="Herdr with a coding agent at left, the Collage pane at top right, and project-order.ts in Neovim below it."
      width="600"
    />
  </a>
  <figcaption>The same layout for reviewing the project card order, with Neovim in the bottom-right pane.</figcaption>
</figure>

## What's next?

The terminal browser still feels a bit slow inside my setup. I'm working on a local fork to make it respond faster.

I really didn't expect arranging my terminal to be this much fun. A small change like giving each feature its own preview helps me find the feature when I run the app. Even a simple picture collage tells me what a branch is about at a glance when I've got a lot going on in Herdr. I'm excited to see what new tools I'll work into my setup over the next few months.

<img
  src="/images/blog/parallel-agents-meme.webp"
  alt="A black-and-white cat at a kitchen table with one paw on a laptop keyboard."
  width="600"
  style="display: block; max-width: 100%; height: auto; margin-inline: auto;"
/>
