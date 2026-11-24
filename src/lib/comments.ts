export const MAX_COMMENT_NAME_LENGTH = 60;
export const MAX_COMMENT_BODY_LENGTH = 2000;

export const COMMENTS_UNCONFIGURED = "comments_unconfigured";
export const COMMENTS_UNCONFIGURED_MESSAGE = "Responses are closed for now.";

export const MAX_COMMENT_DEPTH = 3;
export const MAX_THREAD_COMMENTS = 50;
export const MAX_ARTICLE_COMMENTS = 200;

export type GuestComment = {
    id: number;
    name: string | null;
    body: string;
    createdAt: string;
    parentId: number | null;
    depth: number;
};

export type CommentInput = Pick<GuestComment, "name" | "body" | "parentId">;

export function validateComment(input: unknown): CommentInput {
    if (!input || typeof input !== "object" || !("body" in input) || typeof input.body !== "string") {
        throw new Error("Enter a comment.");
    }

    const body = input.body.trim();
    if (!body || body.length > MAX_COMMENT_BODY_LENGTH) {
        throw new Error(`Enter a comment between 1 and ${MAX_COMMENT_BODY_LENGTH} characters.`);
    }

    const name = "name" in input ? input.name : null;
    if (name != null && (typeof name !== "string" || name.trim().length > MAX_COMMENT_NAME_LENGTH)) {
        throw new Error(`Use a name of at most ${MAX_COMMENT_NAME_LENGTH} characters.`);
    }

    const parentId = "parentId" in input ? input.parentId : null;
    if (parentId !== null && (typeof parentId !== "number" || !Number.isSafeInteger(parentId) || parentId <= 0)) {
        throw new Error("Choose a valid comment to reply to.");
    }

    return { name: name?.trim() || null, body, parentId };
}
