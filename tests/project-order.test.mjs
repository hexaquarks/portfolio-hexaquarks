import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import matter from "gray-matter";
import { compareProjects } from "../src/lib/project-order.ts";

test("Didakt and Tripstree are pinned above Outlate, Neuropo and Texo", () => {
    const projects = ["neuropo", "didakt", "outlate", "texo", "tripstree"].map((slug) => {
        const path = new URL(`../src/lib/content/projects/${slug}.md`, import.meta.url);
        const content = readFileSync(path, "utf8");

        return matter(content).data;
    });

    const [didakt, tripstree, outlate, neuropo, texo] = projects.sort(compareProjects);

    assert.equal(didakt.title, "didakt");
    assert.equal(didakt.pinned, true);
    assert.equal(didakt.in_development, true);

    assert.equal(tripstree.title, "tripstree");
    assert.equal(tripstree.pinned, true);

    assert.equal(outlate.title, "outlate");
    assert.notEqual(outlate.pinned, true);
    assert.equal(outlate.site, "https://outlate.ca/");
    assert.equal(outlate.repo, undefined);

    assert.equal(neuropo.title, "neuropo");
    assert.notEqual(neuropo.pinned, true);

    assert.equal(texo.title, "texo");
    assert.notEqual(texo.pinned, true);
});

test("pinned projects stay ahead of newer unpinned projects", () => {
    const projects = [
        { title: "New project", date: "2026-10" },
        { title: "Tripstree", date: "2025-01", pinned: true },
        { title: "Explicitly unpinned", date: "2026-09", pinned: false },
    ];

    assert.deepEqual(projects.sort(compareProjects).map((project) => project.title), [
        "Tripstree", "New project", "Explicitly unpinned",
    ]);
});

test("multiple pinned projects and unpinned projects each sort newest first", () => {
    const projects = [
        { title: "Older unpinned", date: "2023-01" },
        { title: "Older pinned", date: "2022-01", pinned: true },
        { title: "Newer unpinned", date: "2026-01" },
        { title: "Newer pinned", date: "2025-01", pinned: true },
    ];

    assert.deepEqual(projects.sort(compareProjects).map((project) => project.title), [
        "Newer pinned", "Older pinned", "Newer unpinned", "Older unpinned",
    ]);
});

test("removing a pin restores chronological order", () => {
    const tripstree = { title: "Tripstree", date: "2025-01", pinned: true };
    const newerProject = { title: "New project", date: "2026-10" };

    tripstree.pinned = false;

    assert.deepEqual([tripstree, newerProject].sort(compareProjects), [newerProject, tripstree]);
});

test("undated projects sort last within their group and equal dates retain their order", () => {
    const projects = [
        { title: "Undated unpinned" },
        { title: "Undated pinned", pinned: true },
        { title: "First dated", date: "2025-01" },
        { title: "Second dated", date: "2025-01", pinned: false },
        { title: "Dated pinned", date: "2024-01", pinned: true },
    ];

    assert.deepEqual(projects.sort(compareProjects).map((project) => project.title), [
        "Dated pinned", "Undated pinned", "First dated", "Second dated", "Undated unpinned",
    ]);
});
