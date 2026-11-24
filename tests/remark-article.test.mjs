import assert from "node:assert/strict";
import { test } from "node:test";
import { compile } from "mdsvex";
import remarkArticle from "../src/lib/remark-article.js";

async function compileArticle(markdown) {
    return compile(markdown, { remarkPlugins: [remarkArticle] });
}

test("headings receive matching unique anchors and contents entries", async () => {
    const result = await compileArticle("## Hello **world**\n\n### Hello world\n\n## Café");

    assert.match(result.code, /id="section-hello-world"/);
    assert.match(result.code, /id="section-hello-world-1"/);
    assert.match(result.code, /id="section-café"/);
    assert.match(result.code, /tabindex="-1"/);
    assert.match(result.code, /"title":"Hello world","level":3/);
    assert.match(result.code, /"id":"section-hello-world-1"/);
});

test("reading time excludes frontmatter and rounds up to whole minutes", async () => {
    const prose = "word ".repeat(201);
    const result = await compileArticle(`---\ntitle: "${"metadata ".repeat(400)}"\n---\n\n${prose}`);

    assert.match(result.code, /"readingMinutes":2/);
});

test("short articles have a one minute estimate and no invented headings", async () => {
    const result = await compileArticle("A short article without headings.");

    assert.match(result.code, /"readingMinutes":1/);
    assert.match(result.code, /"headings":\[\]/);
});

test("heading anchors are reset for each article", async () => {
    await compileArticle("## Same heading");
    const result = await compileArticle("## Same heading");

    assert.match(result.code, /id="section-same-heading"/);
    assert.doesNotMatch(result.code, /section-same-heading-1/);
});
