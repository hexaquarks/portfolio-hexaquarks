import type { Client, Row } from "@libsql/client";
import { MAX_ARTICLE_COMMENTS, MAX_COMMENT_DEPTH, MAX_THREAD_COMMENTS } from "../comments.ts";
import type { CommentInput, GuestComment } from "../comments.ts";

export const COMMENT_COOLDOWN_SECONDS = 30;
export const MAX_COMMENTS_PER_SENDER_PER_HOUR = 10;
const HOUR_SECONDS = 60 * 60;

const rejections = {
    hourly_limit: {
        status: 429,
        message: `You can post up to ${MAX_COMMENTS_PER_SENDER_PER_HOUR} comments per hour. Try again later.`,
    },
    missing_parent: { status: 400, message: "Choose a comment on this article to reply to." },
    too_deep: { status: 400, message: "This reply has reached the nesting limit." },
    full_thread: { status: 409, message: "This thread has reached its comment limit." },
    full_article: { status: 409, message: "This article has reached its comment limit." },
};

export class CommentRejected extends Error {
    status: number;

    constructor(reason: keyof typeof rejections) {
        super(rejections[reason].message);
        this.status = rejections[reason].status;
    }
}

async function hasReplyColumns(db: Client) {
    const columns = await db.execute("PRAGMA table_info(comments)");
    return columns.rows.some((column) => column.name === "parent_id");
}

async function migrateReplies(db: Client) {
    if (await hasReplyColumns(db)) {
        return;
    }

    try {
        // Existing comments become roots. Adding all three columns is atomic.
        await db.batch([
            "ALTER TABLE comments ADD COLUMN parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE",
            "ALTER TABLE comments ADD COLUMN root_id INTEGER",
            "ALTER TABLE comments ADD COLUMN depth INTEGER NOT NULL DEFAULT 0",
        ], "write");
    } catch (error) {
        // Another instance may have run the same migration after our schema read.
        if (!(await hasReplyColumns(db))) {
            throw error;
        }
    }
}

export async function initializeComments(db: Client) {
    await db.batch([
        `CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY,
            slug TEXT NOT NULL,
            name TEXT,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL
        )`,
        // Keep IDs above previously deleted comments so stale reply forms never target a new guest.
        "CREATE TABLE IF NOT EXISTS comment_sequence (last_assigned_id INTEGER PRIMARY KEY)",
        `INSERT INTO comment_sequence
         SELECT COALESCE((SELECT MAX(id) FROM comments), 0) WHERE NOT EXISTS (SELECT 1 FROM comment_sequence)`,
        `CREATE TRIGGER IF NOT EXISTS advance_comment_sequence AFTER INSERT ON comments BEGIN
             UPDATE comment_sequence SET last_assigned_id = MAX(last_assigned_id, NEW.id);
         END`,
        `CREATE TABLE IF NOT EXISTS comment_hourly_activity (
            sender TEXT PRIMARY KEY,
            expires_at INTEGER NOT NULL,
            submissions INTEGER NOT NULL
        )`,
        "CREATE INDEX IF NOT EXISTS comments_by_article ON comments (slug, id DESC)",
        `CREATE TABLE IF NOT EXISTS comment_cooldowns (
            sender TEXT PRIMARY KEY,
            expires_at INTEGER NOT NULL
        )`,
    ], "write");

    await migrateReplies(db);

    // Run the limits inside SQLite so concurrent writers see the same committed
    // counts. An aborted insert rolls back the cooldown in the same transaction.
    await db.batch([
        "CREATE INDEX IF NOT EXISTS comments_by_root ON comments (root_id)",
        "CREATE INDEX IF NOT EXISTS comments_by_parent ON comments (parent_id)",
        "DROP TRIGGER IF EXISTS check_hourly_limit",
        `CREATE TRIGGER check_hourly_limit BEFORE UPDATE ON comment_hourly_activity
         WHEN NEW.submissions > ${MAX_COMMENTS_PER_SENDER_PER_HOUR} BEGIN
             SELECT RAISE(ABORT, 'hourly_limit');
         END`,
        "DROP TRIGGER IF EXISTS check_comment_limits",
        `CREATE TRIGGER check_comment_limits BEFORE INSERT ON comments BEGIN
            SELECT RAISE(ABORT, 'missing_parent')
                WHERE NEW.parent_id IS NOT NULL AND NOT EXISTS (
                    SELECT 1 FROM comments WHERE id = NEW.parent_id AND slug = NEW.slug
                );

            SELECT RAISE(ABORT, 'too_deep') WHERE NEW.depth > ${MAX_COMMENT_DEPTH};

            SELECT RAISE(ABORT, 'full_thread')
                WHERE NEW.root_id IS NOT NULL AND (
                    SELECT COUNT(*) FROM comments WHERE root_id = NEW.root_id
                ) >= ${MAX_THREAD_COMMENTS - 1};

            SELECT RAISE(ABORT, 'full_article')
                WHERE (SELECT COUNT(*) FROM comments WHERE slug = NEW.slug) >= ${MAX_ARTICLE_COMMENTS};
        END`,
    ], "write");
}

function readComment(row: Row): GuestComment {
    return {
        id: Number(row.id),
        name: row.name === null ? null : String(row.name),
        body: String(row.body),
        createdAt: String(row.created_at),
        parentId: row.parent_id === null ? null : Number(row.parent_id),
        depth: Number(row.depth),
    };
}

export async function listComments(db: Client, slug: string) {
    // In an oversized pre-limit database, parents precede replies by insertion ID.
    // Limit the oldest rows first so every returned reply has a visible parent.
    const result = await db.execute({
        sql: `SELECT * FROM (
                  SELECT id, name, body, created_at, parent_id, depth FROM comments
                  WHERE slug = ? ORDER BY id LIMIT ?
              ) ORDER BY id DESC`,
        args: [slug, MAX_ARTICLE_COMMENTS],
    });

    return result.rows.map(readComment);
}

export async function addComment(
    db: Client,
    slug: string,
    input: CommentInput,
    sender: string,
    now = new Date(),
) {
    const nowSeconds = Math.floor(now.getTime() / 1000);

    try {
        const [, , , inserted] = await db.batch([
            {
                sql: "DELETE FROM comment_hourly_activity WHERE expires_at <= ?",
                args: [nowSeconds],
            },
            {
                sql: "DELETE FROM comment_cooldowns WHERE expires_at <= ?",
                args: [nowSeconds],
            },
            {
                sql: "INSERT INTO comment_cooldowns (sender, expires_at) VALUES (?, ?) ON CONFLICT DO NOTHING",
                args: [sender, nowSeconds + COMMENT_COOLDOWN_SECONDS],
            },
            {
                // changes() is the preceding cooldown insert's affected row count.
                // A root has no parent row, so its depth starts at zero.
                sql: `INSERT INTO comments (id, slug, name, body, created_at, parent_id, root_id, depth)
                      SELECT last_assigned_id + 1, ?, ?, ?, ?, reply.parent_id,
                             COALESCE(parent.root_id, parent.id), COALESCE(parent.depth + 1, 0)
                      FROM comment_sequence CROSS JOIN (SELECT ? AS parent_id) AS reply
                      LEFT JOIN comments AS parent ON parent.id = reply.parent_id
                      WHERE changes() = 1
                      RETURNING id, name, body, created_at, parent_id, depth`,
                args: [slug, input.name, input.body, now.toISOString(), input.parentId],
            },
            {
                sql: `INSERT INTO comment_hourly_activity (sender, expires_at, submissions)
                      SELECT ?, ?, 1 WHERE changes() = 1
                      ON CONFLICT(sender) DO UPDATE SET submissions = submissions + 1`,
                args: [sender, nowSeconds + HOUR_SECONDS],
            },
        ], "write");

        const row = inserted.rows[0];
        return row ? readComment(row) : null;
    } catch (error) {
        // libSQL wraps SQLite's RAISE message with transport-specific prefixes.
        if (error instanceof Error) {
            for (const reason of Object.keys(rejections) as Array<keyof typeof rejections>) {
                if (error.message.endsWith(reason)) {
                    throw new CommentRejected(reason);
                }
            }
        }

        throw error;
    }
}
