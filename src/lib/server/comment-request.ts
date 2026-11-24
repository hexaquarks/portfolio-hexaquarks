import { validateComment } from "../comments.ts";

// Allows even fully Unicode-escaped JSON for the maximum comment and name lengths.
export const MAX_COMMENT_REQUEST_BYTES = 16 * 1024;

export class CommentRequestTooLarge extends Error {}

export async function readCommentRequest(request: Request) {
    const advertisedLength = Number(request.headers.get("content-length"));
    if (advertisedLength > MAX_COMMENT_REQUEST_BYTES) {
        throw new CommentRequestTooLarge();
    }

    const reader = request.body?.getReader();
    if (!reader) {
        throw new Error("Enter a comment.");
    }

    const decoder = new TextDecoder();
    let bytesRead = 0;
    let json = "";

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                break;
            }

            bytesRead += value.byteLength;
            if (bytesRead > MAX_COMMENT_REQUEST_BYTES) {
                // Canceling Node's incoming stream would reset the socket before the 413 is delivered.
                throw new CommentRequestTooLarge();
            }

            json += decoder.decode(value, { stream: true });
        }
    } finally {
        reader.releaseLock();
    }

    return validateComment(JSON.parse(json + decoder.decode()));
}
