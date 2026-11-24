<script lang="ts">
    import { onMount } from "svelte";
    import { formatPostDate } from "$lib/blog-posts";
    import {
        MAX_COMMENT_BODY_LENGTH,
        MAX_COMMENT_NAME_LENGTH,
        type GuestComment,
        validateComment,
    } from "$lib/comments";

    const POST_FAILURE = "Couldn't post your comment. Try again.";

    let { slug }: { slug: string } = $props();
    const endpoint = $derived(`/api/blog/${encodeURIComponent(slug)}/comments`);

    let comments = $state<GuestComment[]>([]);
    let isLoading = $state(true);
    let loadFailed = $state(false);

    let name = $state("");
    let body = $state("");
    let isPosting = $state(false);
    let postError = $state("");
    let postFeedback = $state("");

    async function loadComments() {
        isLoading = true;
        loadFailed = false;

        try {
            const response = await fetch(endpoint);
            if (!response.ok) {
                loadFailed = true;
                return;
            }

            const { comments: loadedComments }: { comments: GuestComment[] } = await response.json();
            const loadedIds = new Set(loadedComments.map((comment) => comment.id));

            // A post submitted during this request may be newer than the loaded snapshot.
            const recentlyPosted = comments.filter((comment) => !loadedIds.has(comment.id));
            comments = [...recentlyPosted, ...loadedComments];
        } catch {
            loadFailed = true;
        } finally {
            isLoading = false;
        }
    }

    function clearPostFeedback() {
        postError = "";
        postFeedback = "";
    }

    async function postComment(event: SubmitEvent) {
        event.preventDefault();
        if (isPosting) {
            return;
        }

        clearPostFeedback();

        let draft: ReturnType<typeof validateComment>;
        try {
            draft = validateComment({ name, body });
        } catch (error) {
            postError = error instanceof Error ? error.message : POST_FAILURE;
            return;
        }

        isPosting = true;
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(draft),
            });

            const payload: { comment?: GuestComment; message?: string } | null = await response.json().catch(() => null);
            if (!response.ok || !payload?.comment) {
                postError = payload?.message || POST_FAILURE;
                return;
            }

            const posted = payload.comment;
            comments = [posted, ...comments.filter((comment) => comment.id !== posted.id)];
            body = "";
            postFeedback = "Comment posted.";
        } catch {
            postError = POST_FAILURE;
        } finally {
            isPosting = false;
        }
    }

    onMount(() => {
        void loadComments();
    });
</script>

<section id="comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading">Comments</h2>

    <form method="post" action={endpoint} onsubmit={postComment} oninput={clearPostFeedback}>
        <div class="field name-field">
            <label for="comment-name">Name <span>(optional)</span></label>
            <input
                id="comment-name"
                name="name"
                autocomplete="name"
                maxlength={MAX_COMMENT_NAME_LENGTH}
                readonly={isPosting}
                bind:value={name}
            />
        </div>

        <div class="field">
            <label for="comment-body">Message</label>
            <textarea
                id="comment-body"
                name="body"
                rows="4"
                required
                maxlength={MAX_COMMENT_BODY_LENGTH}
                readonly={isPosting}
                bind:value={body}
            ></textarea>
        </div>

        <div class="actions">
            <button class="submit" type="submit" disabled={isPosting}>
                {isPosting ? "Posting…" : "Post comment"}
            </button>
            <span class="feedback" role="status">{postFeedback}</span>
        </div>

        {#if postError}
            <p class="feedback" role="alert">{postError}</p>
        {/if}
    </form>

    <div class="thread">
        {#if isLoading}
            <p class="feedback" role="status">Loading comments…</p>
        {:else if loadFailed}
            <div class="thread-retry">
                <p class="feedback" role="alert">Couldn't load comments.</p>
                <button class="retry" type="button" onclick={loadComments}>Retry</button>
            </div>
        {:else if !comments.length}
            <p class="feedback">No comments yet.</p>
        {/if}

        {#if comments.length}
            <ol aria-label="Posted comments">
                {#each comments as comment (comment.id)}
                    <li>
                        <div class="comment-heading">
                            <strong>{comment.name ?? "Anonymous"}</strong>
                            <time datetime={comment.createdAt}>{formatPostDate(comment.createdAt)}</time>
                        </div>
                        <p class="comment-body">{comment.body}</p>
                    </li>
                {/each}
            </ol>
        {/if}
    </div>
</section>

<style>
    section {
        margin-top: 2.5rem;
    }

    h2 {
        font-size: 1.375rem;
        font-weight: 600;
        line-height: 1.25;
    }

    form {
        display: grid;
        gap: 1rem;
        margin-top: 1.125rem;
    }

    .field {
        display: grid;
        gap: 0.375rem;
        min-width: 0;
    }

    @media (min-width: 40rem) {
        .name-field {
            max-width: 22rem;
        }
    }

    label {
        width: fit-content;
        font-size: 0.875rem;
        font-weight: 600;
    }

    label span {
        color: var(--color-zinc-400);
        font-weight: 400;
    }

    input,
    textarea {
        width: 100%;
        padding: 0.625rem 0.75rem;
        border: 1px solid var(--color-zinc-500);
        border-radius: 0.375rem;
        background: var(--color-zinc-950);
        color: var(--color-zinc-100);
        line-height: 1.5;
    }

    textarea {
        resize: vertical;
    }

    input:focus-visible,
    textarea:focus-visible,
    button:focus-visible {
        outline: 2px solid var(--color-zinc-300);
        outline-offset: 3px;
    }

    .actions,
    .thread-retry {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.875rem;
    }

    button {
        min-height: 2.75rem;
        font-size: 0.875rem;
        cursor: pointer;
    }

    .submit {
        padding-inline: 1rem;
        border-radius: 0.375rem;
        background: var(--color-zinc-200);
        color: var(--color-zinc-950);
        font-weight: 600;
    }

    .submit:hover:not(:disabled) {
        background: white;
    }

    .submit:disabled {
        opacity: 0.65;
        cursor: wait;
    }

    .feedback {
        color: var(--color-zinc-400);
        font-size: 0.875rem;
    }

    .feedback[role="alert"] {
        color: var(--color-zinc-200);
    }

    .thread {
        margin-top: 1.5rem;
    }

    .retry {
        color: var(--color-zinc-200);
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }

    .retry:hover {
        color: white;
    }

    li {
        padding-block: 1rem;
        border-top: 1px solid var(--color-zinc-800);
        overflow-wrap: anywhere;
    }

    .comment-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.25rem 1rem;
        font-size: 0.875rem;
    }

    time {
        color: var(--color-zinc-400);
        font-family: var(--font-mono);
        font-size: 0.75rem;
    }

    .comment-body {
        margin-top: 0.375rem;
        color: var(--color-zinc-300);
        line-height: 1.65;
        white-space: pre-wrap;
    }
</style>
