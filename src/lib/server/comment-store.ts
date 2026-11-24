import type { Client, Row } from "@libsql/client";
import type { GuestComment } from "../comments";

export const COMMENT_COOLDOWN_SECONDS = 30;

export async function initializeComments(db: Client) {
    await db.batch([
        `CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY,
            slug TEXT NOT NULL,
            name TEXT,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL
        )`,
        "CREATE INDEX IF NOT EXISTS comments_by_article ON comments (slug, id DESC)",
        `CREATE TABLE IF NOT EXISTS comment_cooldowns (
            sender TEXT PRIMARY KEY,
            expires_at INTEGER NOT NULL
        )`,
    ], "write");
}

function readComment(row: Row): GuestComment {
    return {
        id: Number(row.id),
        name: row.name === null ? null : String(row.name),
        body: String(row.body),
        createdAt: String(row.created_at),
    };
}

export async function listComments(db: Client, slug: string) {
    const result = await db.execute({
        sql: "SELECT id, name, body, created_at FROM comments WHERE slug = ? ORDER BY id DESC",
        args: [slug],
    });

    return result.rows.map(readComment);
}

export async function addComment(
    db: Client,
    slug: string,
    input: Pick<GuestComment, "name" | "body">,
    sender: string,
    now = new Date(),
) {
    const nowSeconds = Math.floor(now.getTime() / 1000);
    const expiresAt = nowSeconds + COMMENT_COOLDOWN_SECONDS;

    // In the same write transaction, insert the comment only if the sender
    // acquired a cooldown. SQLite changes() reports the preceding insert's row count.
    const results = await db.batch([
        {
            sql: "DELETE FROM comment_cooldowns WHERE expires_at <= ?",
            args: [nowSeconds],
        },
        {
            sql: "INSERT INTO comment_cooldowns (sender, expires_at) VALUES (?, ?) ON CONFLICT DO NOTHING",
            args: [sender, expiresAt],
        },
        {
            sql: `INSERT INTO comments (slug, name, body, created_at)
                  SELECT ?, ?, ?, ? WHERE changes() = 1
                  RETURNING id, name, body, created_at`,
            args: [slug, input.name, input.body, now.toISOString()],
        },
    ], "write");

    const inserted = results.at(-1)!.rows[0];
    return inserted ? readComment(inserted) : null;
}
