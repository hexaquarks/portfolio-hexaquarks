import { MAX_COMMENT_DEPTH, type GuestComment } from "./comments.ts";

export type CommentThread = {
    comment: GuestComment;
    replies: CommentThread[];
};

export function mergeComments(current: GuestComment[], incoming: GuestComment[]): GuestComment[] {
    const byId = new Map(current.map((comment) => [comment.id, comment]));

    for (const comment of incoming) {
        byId.set(comment.id, comment);
    }

    return [...byId.values()].sort((first, second) => second.id - first.id);
}

export function buildCommentThreads(comments: GuestComment[]): CommentThread[] {
    const byId = new Map<number, CommentThread>();
    const roots: CommentThread[] = [];

    for (const comment of comments) {
        byId.set(comment.id, { comment, replies: [] });
    }

    for (const thread of byId.values()) {
        const { parentId, depth } = thread.comment;
        const parent = parentId === null ? undefined : byId.get(parentId);

        // Show a response at the root if its parent is absent from this snapshot.
        if (!parent || depth !== parent.comment.depth + 1 || depth > MAX_COMMENT_DEPTH) {
            roots.push(thread);
            continue;
        }

        parent.replies.push(thread);
    }

    return roots;
}

export function countThreadComments(thread: CommentThread): number {
    let count = 1;

    for (const reply of thread.replies) {
        count += countThreadComments(reply);
    }

    return count;
}
