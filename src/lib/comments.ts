export const MAX_COMMENT_NAME_LENGTH = 60;
export const MAX_COMMENT_BODY_LENGTH = 2000;

export type GuestComment = {
    id: number;
    name: string | null;
    body: string;
    createdAt: string;
};

export function validateComment(input: unknown): { name: string | null; body: string } {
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

    return { name: name?.trim() || null, body };
}
