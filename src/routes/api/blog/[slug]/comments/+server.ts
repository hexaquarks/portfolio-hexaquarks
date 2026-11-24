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

function logDatabaseFailure(operation: string, cause: unknown) {
    // Driver messages may include credentials, URLs or SQL. Extract only known diagnostic fields.
    const knownNames = ["LibsqlError", "LibsqlBatchError", "TypeError", "Error"];
    const name = cause instanceof Error && knownNames.includes(cause.name) ? cause.name : "UnknownError";
    let code: string | undefined;
    let detail: string | undefined;

    if (cause instanceof Error) {
        if ("code" in cause && typeof cause.code === "string") {
            const knownCode = /^(?:SQL(?:ITE)?_[A-Z_]+|HRANA_[A-Z_]+|ERR_MODULE_NOT_FOUND|SERVER_ERROR)$/;
            if (knownCode.test(cause.code)) {
                code = cause.code;
            }
        }

        const httpStatus = cause.message.match(/HTTP status ([45]\d{2})\b/i);
        const sqlPosition = cause.message.match(/syntax error at \((\d+), (\d+)\)/i);
        if (httpStatus) {
            detail = `Upstream HTTP ${httpStatus[1]}`;
        } else if (sqlPosition) {
            detail = `SQL syntax error at line ${sqlPosition[1]}, column ${sqlPosition[2]}`;
        }
    }

    console.error("Comments database unavailable", { operation, name, code, detail });
}

function unavailable(cause: unknown, operation: string) {
    if (!(cause instanceof CommentDatabaseUnconfigured)) {
        logDatabaseFailure(operation, cause);
    }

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

    let operation = "initialize for GET";
    try {
        const db = await commentDatabase();
        operation = "list comments";
        const comments = await listComments(db, params.slug);

        return json({ comments }, { headers: { "cache-control": "no-store" } });
    } catch (cause) {
        return unavailable(cause, operation);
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

    let operation = "initialize for POST";
    try {
        const db = await commentDatabase();
        operation = "insert comment";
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

        return unavailable(cause, operation);
    }
};
