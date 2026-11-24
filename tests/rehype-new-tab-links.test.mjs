import assert from "node:assert/strict";
import { test } from "node:test";
import { compile } from "mdsvex";
import rehypeNewTabLinks from "../src/lib/rehype-new-tab-links.js";

test("Markdown page, section, and reference links open in isolated tabs", async () => {
    const markdown = [
        "[Blog](/blog) [Section](#section) [Reference][ref]",
        "",
        "[ref]: https://example.com/",
    ].join("\n");

    const result = await compile(markdown, { rehypePlugins: [rehypeNewTabLinks] });
    const anchors = result.code.match(/<a\b[^>]*>/g) ?? [];
    const expectedHrefs = ["/blog", "#section", "https://example.com/"];

    assert.equal(anchors.length, expectedHrefs.length);

    for (const [index, anchor] of anchors.entries()) {
        assert.ok(anchor.includes(`href="${expectedHrefs[index]}"`));
        assert.ok(anchor.includes('target="_blank"'));
        assert.ok(anchor.includes('rel="noopener noreferrer"'));
    }
});
