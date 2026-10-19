import assert from "node:assert/strict";
import { test } from "node:test";
import { collectBlogPosts, formatPostDate } from "../src/lib/blog-posts.ts";

const metadata = {
    title: "Building small tools",
    date: "2026-10-17",
    excerpt: "Notes from a side project.",
    headings: [],
    readingMinutes: 1,
};

test("blog posts derive URLs from filenames and sort newest first", () => {
    const posts = collectBlogPosts({
        "/content/older-post.md": { ...metadata, date: "2025-01-01" },
        "/content/newer-post.md": metadata,
    });

    assert.deepEqual(posts.map((post) => post.slug), ["newer-post", "older-post"]);
    assert.deepEqual(posts[0], { ...metadata, slug: "newer-post" });
});

test("an empty blog is supported", () => {
    assert.deepEqual(collectBlogPosts({}), []);
});

test("missing or blank required fields identify the broken file", () => {
    for (const field of ["title", "date"]) {
        for (const value of [undefined, " ", 42]) {
            assert.throws(
                () => collectBlogPosts({ "broken-post.md": { ...metadata, [field]: value } }),
                new RegExp(`broken-post.md: ${field}`),
            );
        }
    }

    assert.throws(() => collectBlogPosts({ "broken-post.md": undefined }), /frontmatter/);
});

test("posts can be previewed without a summary", () => {
    for (const excerpt of [undefined, "", "   "]) {
        const posts = collectBlogPosts({ "draft.md": { ...metadata, excerpt } });

        assert.equal(posts[0].excerpt, "");
        assert.equal(posts[0].title, metadata.title);
    }

    assert.throws(
        () => collectBlogPosts({ "draft.md": { ...metadata, excerpt: 42 } }),
        /draft.md: excerpt must be a string/,
    );
});

test("invalid calendar dates and unsafe filenames are rejected", () => {
    for (const date of ["2026-02-30", "2025-02-29", "2026-13-01", "2026-1-1", "yesterday"]) {
        assert.throws(() => collectBlogPosts({ "post.md": { ...metadata, date } }), /YYYY-MM-DD/);
    }

    assert.throws(() => collectBlogPosts({ "A post!.md": metadata }), /filename/);
    assert.equal(collectBlogPosts({ "leap-day.md": { ...metadata, date: "2024-02-29" } }).length, 1);
});

test("display dates keep the published calendar day across time zones", () => {
    assert.equal(formatPostDate("2026-10-17"), "October 17, 2026");
});
