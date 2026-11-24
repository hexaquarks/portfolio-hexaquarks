import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { createClient } from "@libsql/client";
import { MAX_COMMENT_BODY_LENGTH, MAX_COMMENT_NAME_LENGTH, validateComment } from "../src/lib/comments.ts";
import {
    addComment,
    COMMENT_COOLDOWN_SECONDS,
    initializeComments,
    listComments,
} from "../src/lib/server/comment-store.ts";

test("guest comments allow an optional name and retain plain text", () => {
    assert.deepEqual(validateComment({ name: " Ana ", body: " <b>Hello</b> " }), {
        name: "Ana",
        body: "<b>Hello</b>",
    });
    assert.deepEqual(validateComment({ body: "Hi" }), { name: null, body: "Hi" });
    assert.deepEqual(validateComment({ name: " ", body: "Hi" }), { name: null, body: "Hi" });
});

test("guest comments reject empty, malformed and oversized fields", () => {
    const invalidInputs = [
        null,
        {},
        { body: 6 },
        { body: "  " },
        { name: {}, body: "Hi" },
    ];

    for (const invalid of invalidInputs) {
        assert.throws(() => validateComment(invalid));
    }

    const body = "x".repeat(MAX_COMMENT_BODY_LENGTH);
    const name = "a".repeat(MAX_COMMENT_NAME_LENGTH);

    assert.deepEqual(validateComment({ name, body }), { name, body });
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
