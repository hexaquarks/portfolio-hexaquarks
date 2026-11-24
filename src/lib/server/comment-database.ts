import type { Client } from "@libsql/client";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { dev } from "$app/environment";
import { env } from "$env/dynamic/private";
import { initializeComments } from "./comment-store";

let connection: Promise<Client> | undefined;

export class CommentDatabaseUnconfigured extends Error {}

async function connect() {
    let url = env.COMMENTS_DATABASE_URL?.trim();
    let authToken = env.COMMENTS_DATABASE_AUTH_TOKEN;

    const tursoUrl = env.TURSO_DATABASE_URL?.trim();
    const tursoToken = env.TURSO_AUTH_TOKEN?.trim();
    if (!url && !dev && tursoUrl && tursoToken) {
        url = tursoUrl;
        authToken = tursoToken;
    }

    if (!url && dev) {
        const directory = join(homedir(), ".local", "state", "dev-portfolio");
        await mkdir(directory, { recursive: true });
        url = pathToFileURL(join(directory, "comments.db")).href;
    }

    if (!url) {
        throw new CommentDatabaseUnconfigured("Configure a comments database or connect the Turso integration.");
    }

    // The hosted database only needs HTTP. Keep the native SQLite library local to file connections.
    const driver = url.startsWith("file:")
        ? await import("@libsql/client/sqlite3")
        : await import("@libsql/client/http");
    const db = driver.createClient({ url, authToken });

    try {
        await initializeComments(db);
        return db;
    } catch (error) {
        db.close();
        throw error;
    }
}

export function commentDatabase() {
    if (!connection) {
        connection = connect().catch((error) => {
            connection = undefined;
            throw error;
        });
    }

    return connection;
}
