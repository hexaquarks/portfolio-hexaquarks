import { error, json } from "@sveltejs/kit";
import { blogPosts } from "$lib/blog";
import { COMMENTS_UNCONFIGURED, COMMENTS_UNCONFIGURED_MESSAGE } from "$lib/comments";
import { CommentRequestTooLarge, readCommentRequest } from "$lib/server/comment-request";
import { commentDatabase, CommentDatabaseUnconfigured } from "$lib/server/comment-database";
import { addComment, CommentRejected, COMMENT_COOLDOWN_SECONDS, listComments } from "$lib/server/comment-store";
import type { RequestHandler } from "./$types";

export const prerender = false;

function requireArticle(slug: string) {
    if (!blogPosts.some((post) => post.slug === slug)) {
        error(404, "Post not found.");
    }
}

function unavailable(cause: unknown) {
    const payload = cause instanceof CommentDatabaseUnconfigured
        ? { code: COMMENTS_UNCONFIGURED, message: COMMENTS_UNCONFIGURED_MESSAGE }
        : { message: "Comments are currently unavailable." };

    return json(payload, {
        status: 503,
        headers: { "cache-control": "no-store" },
    });
}

export const GET: RequestHandler = async ({ params }) => {
    requireArticle(params.slug);

    try {
        const db = await commentDatabase();
        const comments = await listComments(db, params.slug);

        return json({ comments }, { headers: { "cache-control": "no-store" } });
    } catch (cause) {
        return unavailable(cause);
    }
};

export const POST: RequestHandler = async ({ params, request, getClientAddress }) => {
    requireArticle(params.slug);

    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
        return json({ message: "Send the comment as JSON." }, { status: 415 });
    }

    let input;
    try {
        input = await readCommentRequest(request);
    } catch (cause) {
        if (cause instanceof CommentRequestTooLarge) {
            return json({ message: "The comment request is too large." }, { status: 413 });
        }

        const invalid = cause instanceof Error && !(cause instanceof SyntaxError);
        const message = invalid ? cause.message : "Send a valid JSON comment.";
        return json({ message }, { status: 400 });
    }

    try {
        const db = await commentDatabase();
        const comment = await addComment(db, params.slug, input, getClientAddress());

        if (!comment) {
            return json({ message: `Wait ${COMMENT_COOLDOWN_SECONDS} seconds before posting again.` }, {
                status: 429,
                headers: { "retry-after": String(COMMENT_COOLDOWN_SECONDS) },
            });
        }

        return json({ comment }, { status: 201 });
    } catch (cause) {
        if (cause instanceof CommentRejected) {
            return json({ message: cause.message }, { status: cause.status });
        }

        return unavailable(cause);
    }
};
