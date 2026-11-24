import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCommentThreads, countThreadComments, mergeComments } from "../src/lib/comment-threads.ts";

function comment(id, parentId = null, depth = 0) {
    return {
        id,
        parentId,
        depth,
        name: null,
        body: `Response ${id}`,
        createdAt: "2026-11-23T12:00:00Z",
    };
}

test("merging a slower fetch keeps new comments ordered by saved ID", () => {
    const first = comment(1);
    const second = comment(2);
    const newest = comment(3, second.id, 1);

    const merged = mergeComments([newest, second], [second, first]);

    assert.deepEqual(merged, [newest, second, first]);
});

test("threads preserve three reply levels and newest-first siblings", () => {
    const root = comment(1);
    const olderReply = comment(2, root.id, 1);
    const newerReply = comment(3, root.id, 1);
    const secondLevel = comment(4, newerReply.id, 2);
    const thirdLevel = comment(5, secondLevel.id, 3);

    const [thread] = buildCommentThreads([thirdLevel, secondLevel, newerReply, olderReply, root]);
    const [newerBranch] = thread.replies;
    const [secondBranch] = newerBranch.replies;
    const [thirdBranch] = secondBranch.replies;

    assert.equal(thread.comment, root);
    assert.deepEqual(thread.replies.map(({ comment }) => comment), [newerReply, olderReply]);
    assert.equal(thirdBranch.comment, thirdLevel);
    assert.equal(countThreadComments(thread), 5);
});

test("a missing parent does not hide a response or its descendants", () => {
    const orphan = comment(3, 2, 1);
    const nested = comment(4, orphan.id, 2);

    const [thread] = buildCommentThreads([nested, orphan]);

    assert.equal(thread.comment, orphan);
    assert.equal(thread.replies[0].comment, nested);
});
