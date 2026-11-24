import assert from "node:assert/strict";
import { test } from "node:test";
import { compile } from "mdsvex";
import rehypeNewTabLinks from "../src/lib/rehype-new-tab-links.js";

test("Markdown page and section links stay in the current tab", async () => {
    const markdown = "[Blog](/blog) [Post](/blog/article) [Section](#section)";
    const result = await compile(markdown, { rehypePlugins: [rehypeNewTabLinks] });

    assert.match(result.code, /<a href="\/blog">Blog/);
    assert.match(result.code, /<a href="\/blog\/article">Post/);
    assert.match(result.code, /<a href="#section">Section/);
});

test("Markdown screenshot and external reference links open in isolated tabs", async () => {
    const markdown = [
        "[Screenshot](/images/workspace.webp) [Reference][ref]",
        "",
        "[ref]: https://example.com/",
    ].join("\n");

    const result = await compile(markdown, { rehypePlugins: [rehypeNewTabLinks] });
    const anchors = result.code.match(/<a\b[^>]*>/g) ?? [];
    const expectedHrefs = ["/images/workspace.webp", "https://example.com/"];

    assert.equal(anchors.length, expectedHrefs.length);

    for (const [index, anchor] of anchors.entries()) {
        assert.ok(anchor.includes(`href="${expectedHrefs[index]}"`));
        assert.ok(anchor.includes('target="_blank"'));
        assert.ok(anchor.includes('rel="noopener noreferrer"'));
    }
});
