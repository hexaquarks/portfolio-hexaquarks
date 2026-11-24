import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { createClient } from "@libsql/client";
import {
    MAX_ARTICLE_COMMENTS,
    MAX_COMMENT_BODY_LENGTH,
    MAX_COMMENT_DEPTH,
    MAX_COMMENT_NAME_LENGTH,
    MAX_THREAD_COMMENTS,
    validateComment,
} from "../src/lib/comments.ts";
import { CommentRequestTooLarge, MAX_COMMENT_REQUEST_BYTES, readCommentRequest } from "../src/lib/server/comment-request.ts";
import {
    addComment,
    COMMENT_COOLDOWN_SECONDS,
    initializeComments,
    listComments,
    MAX_COMMENTS_PER_SENDER_PER_HOUR,
} from "../src/lib/server/comment-store.ts";

test("guest comments allow an optional name and retain plain text", () => {
    assert.deepEqual(validateComment({ name: " Ana ", body: " <b>Hello</b> " }), {
        name: "Ana",
        body: "<b>Hello</b>",
        parentId: null,
    });
    assert.deepEqual(validateComment({ body: "Hi" }), { name: null, body: "Hi", parentId: null });
    assert.deepEqual(validateComment({ name: " ", body: "Hi" }), { name: null, body: "Hi", parentId: null });
});

test("guest comments reject empty, malformed and oversized fields", () => {
    const invalidInputs = [
        null,
        {},
        { body: 6 },
        { body: "  " },
        { name: {}, body: "Hi" },
        { parentId: "1", body: "Hi" },
        { parentId: 0, body: "Hi" },
        { parentId: 1.5, body: "Hi" },
        { parentId: Number.MAX_SAFE_INTEGER + 1, body: "Hi" },
    ];

    for (const invalid of invalidInputs) {
        assert.throws(() => validateComment(invalid));
    }

    const body = "x".repeat(MAX_COMMENT_BODY_LENGTH);
    const name = "a".repeat(MAX_COMMENT_NAME_LENGTH);

    assert.deepEqual(validateComment({ name, body }), { name, body, parentId: null });
    assert.throws(() => validateComment({ name: name + "a", body }));
    assert.throws(() => validateComment({ name, body: body + "x" }));
});

test("comments persist per article and throttle only the original sender", async (context) => {
    const directory = await mkdtemp(join(tmpdir(), "portfolio-comments-"));
    const url = pathToFileURL(join(directory, "comments.db")).href;
    let db = createClient({ url });

    context.after(async () => {
        db.close();
        await rm(directory, { recursive: true, force: true });
    });

    await initializeComments(db);
    const input = validateComment({ body: "It's a guest's comment." });
    const start = new Date("2026-01-01T12:00:00Z");

    const first = await addComment(db, "first", input, "guest-one", start);
    assert.equal(first.body, input.body);
    assert.equal(first.name, null);
    assert.equal(first.createdAt, start.toISOString());

    const duplicate = await addComment(db, "second", input, "guest-one", start);
    assert.equal(duplicate, null);
    assert.deepEqual(await listComments(db, "second"), []);

    const second = await addComment(db, "first", input, "guest-two", start);
    const afterCooldown = new Date(start.getTime() + COMMENT_COOLDOWN_SECONDS * 1000);
    const third = await addComment(db, "second", input, "guest-one", afterCooldown);

    db.close();
    db = createClient({ url });
    await initializeComments(db);

    assert.deepEqual(await listComments(db, "first"), [second, first]);
    assert.deepEqual(await listComments(db, "second"), [third]);
});

test("legacy rows become roots, and parents and depth are enforced on the server", async (context) => {
    const db = createClient({ url: ":memory:" });
    context.after(() => db.close());
    await db.executeMultiple(`
        CREATE TABLE comments (id INTEGER PRIMARY KEY, slug TEXT, name TEXT, body TEXT, created_at TEXT);
        INSERT INTO comments VALUES (1, 'old', null, 'Original post', '2026-01-02T12:30:00.000Z');
    `);
    await initializeComments(db);

    const [root] = await listComments(db, "old");
    assert.equal(root.depth, 0);
    assert.equal(root.parentId, null);
    assert.equal(root.body, "Original post");

    const reply = (slug, parentId, sender) => {
        const input = validateComment({ body: "A reply", parentId });
        return addComment(db, slug, input, sender);
    };

    await assert.rejects(reply("another-article", root.id, "guest"), { status: 400 });
    await assert.rejects(reply("old", 999, "guest"), { status: 400 });

    let parent = root;
    for (let depth = 1; depth <= MAX_COMMENT_DEPTH; depth++) {
        const child = await reply("old", parent.id, "guest-" + depth);
        assert.equal(child.depth, depth);
        assert.equal(child.parentId, parent.id);
        parent = child;
    }

    await assert.rejects(reply("old", parent.id, "guest"), { status: 400 });
    assert.ok(await reply("old", root.id, "guest"), "Rejected replies must not consume the sender cooldown.");
});

test("only one writer can take the final thread or article slot", async (context) => {
    const directory = await mkdtemp(join(tmpdir(), "portfolio-thread-limits-"));
    const url = pathToFileURL(join(directory, "comments.db")).href;
    const db = createClient({ url });
    const otherWriter = createClient({ url });
    context.after(async () => {
        db.close();
        otherWriter.close();
        await rm(directory, { recursive: true, force: true });
    });

    await Promise.all([initializeComments(db), initializeComments(otherWriter)]);
    const rootInput = validateComment({ body: "Root" });
    const root = await addComment(db, "full", rootInput, "root");
    const replyInput = validateComment({ body: "Reply", parentId: root.id });

    async function fillUntilOneSlotRemains(count, input) {
        for (let index = 1; index <= count; index++) {
            await addComment(db, "full", input, input.body + index);
        }
    }

    async function claimLastSlot(input) {
        const writes = await Promise.allSettled([
            addComment(db, "full", input, input.body + " guest A"),
            addComment(otherWriter, "full", input, input.body + " guest B"),
        ]);
        assert.equal(writes.filter((write) => write.status === "fulfilled" && write.value).length, 1);
        const denied = writes.find((write) => write.status === "rejected");
        assert.equal(denied.reason.status, 409);
    }

    // The root and the final reply each occupy one slot.
    await fillUntilOneSlotRemains(MAX_THREAD_COMMENTS - 2, replyInput);
    await claimLastSlot(replyInput);
    assert.equal((await listComments(db, "full")).length, MAX_THREAD_COMMENTS);

    await fillUntilOneSlotRemains(MAX_ARTICLE_COMMENTS - MAX_THREAD_COMMENTS - 1, rootInput);
    await claimLastSlot(rootInput);
    assert.equal((await listComments(db, "full")).length, MAX_ARTICLE_COMMENTS);

    assert.ok(await addComment(db, "different", rootInput, "reader"));
});

test("request size is bounded even without a content-length header", async () => {
    const large = " ".repeat(MAX_COMMENT_REQUEST_BYTES);
    const advertised = new Request("http://localhost/", {
        method: "POST",
        headers: { "content-length": String(MAX_COMMENT_REQUEST_BYTES + 1) },
        body: "{}",
    });
    await assert.rejects(readCommentRequest(advertised), CommentRequestTooLarge);

    const encoder = new TextEncoder();
    const chunks = [large, "{}"];
    const body = new ReadableStream({
        pull(controller) {
            const part = chunks.shift();
            if (part) {
                controller.enqueue(encoder.encode(part));
            } else {
                controller.close();
            }
        },
    });
    const chunked = new Request("http://localhost/", { method: "POST", body, duplex: "half" });
    await assert.rejects(readCommentRequest(chunked), CommentRequestTooLarge);
});

test("a deleted comment ID cannot be reused by a stale reply form", async (context) => {
    const db = createClient({ url: ":memory:" });
    context.after(() => db.close());
    await initializeComments(db);

    const input = validateComment({ body: "Hello" });
    const first = await addComment(db, "post", input, "first");
    await db.execute({ sql: "DELETE FROM comments WHERE id = ?", args: [first.id] });
    await initializeComments(db);

    // A writer from the previous deployment may still use an automatic SQLite ID.
    const externalId = first.id + 10;
    await db.execute({
        sql: "INSERT INTO comments (id, slug, body, created_at) VALUES (?, ?, ?, ?)",
        args: [externalId, "post", "Another writer", first.createdAt],
    });
    await db.execute({ sql: "DELETE FROM comments WHERE id = ?", args: [externalId] });

    const replacement = await addComment(db, "post", input, "second");
    assert.ok(replacement.id > externalId);
    const stale = validateComment({ body: "Reply", parentId: first.id });
    await assert.rejects(addComment(db, "post", stale, "third"), { status: 400 });
});

test("hourly rate limits span posts while other senders can continue", async (context) => {
    const directory = await mkdtemp(join(tmpdir(), "portfolio-hourly-comments-"));
    const url = pathToFileURL(join(directory, "comments.db")).href;
    const first = createClient({ url });
    const second = createClient({ url });
    context.after(async () => {
        first.close();
        second.close();
        await rm(directory, { recursive: true, force: true });
    });

    await initializeComments(first);
    const start = new Date("2026-01-01T12:00:00Z");
    const input = validateComment({ body: "Hello" });

    function afterCooldowns(count) {
        return new Date(start.getTime() + count * COMMENT_COOLDOWN_SECONDS * 1000);
    }

    for (let index = 0; index < MAX_COMMENTS_PER_SENDER_PER_HOUR - 1; index++) {
        assert.ok(await addComment(first, "post", input, "guest", afterCooldowns(index)));
    }

    const finalSlot = afterCooldowns(MAX_COMMENTS_PER_SENDER_PER_HOUR - 1);
    const writes = await Promise.all([
        addComment(first, "another", input, "guest", finalSlot),
        addComment(second, "another", input, "guest", finalSlot),
    ]);
    assert.equal(writes.filter(Boolean).length, 1);

    const capped = afterCooldowns(MAX_COMMENTS_PER_SENDER_PER_HOUR);
    await assert.rejects(addComment(second, "another", input, "guest", capped), { status: 429 });
    assert.ok(await addComment(second, "another", input, "other", capped));

    const nextHour = new Date("2026-01-01T13:00:00Z");
    assert.ok(await addComment(first, "another", input, "guest", nextHour));
    const history = await first.execute({
        sql: "SELECT submissions FROM comment_hourly_activity WHERE sender = ?",
        args: ["guest"],
    });
    assert.equal(history.rows[0].submissions, 1);
});

test("reads cap oversized pre-limit articles and preserve the original rows", async (context) => {
    const db = createClient({ url: ":memory:" });
    context.after(() => db.close());

    await db.executeMultiple(`
        CREATE TABLE comments (id INTEGER PRIMARY KEY, slug TEXT, name TEXT, body TEXT, created_at TEXT);
        WITH RECURSIVE ids(id) AS (
            SELECT 1 UNION ALL SELECT id + 1 FROM ids WHERE id <= ${MAX_ARTICLE_COMMENTS}
        )
        INSERT INTO comments SELECT id, 'old', null, 'Old comment', '2026-01-01T00:00:00Z' FROM ids;
    `);
    await initializeComments(db);

    const visible = await listComments(db, "old");
    assert.equal(visible.length, MAX_ARTICLE_COMMENTS);
    assert.equal(visible[0].id, MAX_ARTICLE_COMMENTS);
    assert.equal(visible.at(-1).id, 1);
    const stored = await db.execute("SELECT COUNT(*) AS count FROM comments");
    assert.equal(stored.rows[0].count, MAX_ARTICLE_COMMENTS + 1);
});
