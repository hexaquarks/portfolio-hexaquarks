<script lang="ts">
    import { onMount, tick } from "svelte";
    import { formatPostDate } from "$lib/blog-posts";
    import { buildCommentThreads, countThreadComments, mergeComments, type CommentThread } from "$lib/comment-threads";
    import {
        COMMENTS_UNCONFIGURED,
        COMMENTS_UNCONFIGURED_MESSAGE,
        MAX_ARTICLE_COMMENTS,
        MAX_COMMENT_DEPTH,
        MAX_THREAD_COMMENTS,
        type CommentInput,
        type GuestComment,
    } from "$lib/comments";
    import ResponseAvatar from "$lib/components/ResponseAvatar.svelte";
    import ResponseComposer from "$lib/components/ResponseComposer.svelte";

    const POST_FAILURE = "Couldn't post your response. Try again.";
    const ARTICLE_LIMIT_REACHED = "This article has reached its response limit.";
    const THREAD_LIMIT_REACHED = "This thread has reached its reply limit.";

    let { slug }: { slug: string } = $props();
    const endpoint = $derived(`/api/blog/${encodeURIComponent(slug)}/comments`);

    let comments = $state<GuestComment[]>([]);
    const threads = $derived(buildCommentThreads(comments));
    const articleLimit = $derived(comments.length >= MAX_ARTICLE_COMMENTS ? ARTICLE_LIMIT_REACHED : undefined);
    let availability = $state<"loading" | "ready" | "unconfigured" | "error">("loading");
    const serviceClosed = $derived(availability === "unconfigured" ? COMMENTS_UNCONFIGURED_MESSAGE : undefined);
    const composerBlockedReason = $derived(serviceClosed ?? articleLimit);

    let hasOpenedComposer = $state(false);
    let replyForms = $state<Partial<Record<number, boolean>>>({});
    let collapsedReplies = $state<Partial<Record<number, boolean>>>({});

    async function loadComments() {
        availability = "loading";

        try {
            const response = await fetch(endpoint);
            const payload: { comments?: GuestComment[]; code?: string } = await response.json();
            if (!response.ok || !Array.isArray(payload.comments)) {
                availability = payload.code === COMMENTS_UNCONFIGURED ? "unconfigured" : "error";
                return;
            }

            // Keep any responses posted while this request was in flight.
            comments = mergeComments(comments, payload.comments);
            availability = "ready";
        } catch {
            availability = "error";
        }
    }

    async function postComment(draft: CommentInput) {
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(draft),
            });

            const payload: { comment?: GuestComment; message?: string; code?: string } | null =
                await response.json().catch(() => null);

            if (payload?.code === COMMENTS_UNCONFIGURED) {
                availability = "unconfigured";
                return COMMENTS_UNCONFIGURED_MESSAGE;
            }
            if (!response.ok || !payload?.comment) {
                return payload?.message || POST_FAILURE;
            }

            comments = mergeComments(comments, [payload.comment]);
            if (draft.parentId !== null) {
                collapsedReplies[draft.parentId] = false;
            }
        } catch {
            return POST_FAILURE;
        }
    }

    async function toggleReplyForm(commentId: number) {
        const isOpening = !replyForms[commentId];
        replyForms[commentId] = isOpening;

        if (isOpening) {
            await tick();
            document.getElementById(`reply-form-${commentId}`)?.querySelector("textarea")?.focus();
        }
    }

    function rememberOpenComposer(event: Event) {
        const composer = event.currentTarget;
        if (composer instanceof HTMLDetailsElement && composer.open) {
            hasOpenedComposer = true;
        }
    }

    onMount(() => {
        void loadComments();
    });
</script>

<section id="comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading">
        Responses
        {#if availability === "ready"}
            <span class="response-count">({comments.length})</span>
        {/if}
    </h2>

    {#if availability === "ready" && articleLimit}
        <p class="feedback limit-notice" role="status">{articleLimit}</p>
    {/if}

    {#if (availability === "ready" && !articleLimit) || hasOpenedComposer}
        <details class="composer" ontoggle={rememberOpenComposer}>
            <summary>
                <ResponseAvatar />
                <span class="composer-prompt open-prompt">What are your thoughts?</span>
                <span class="composer-prompt close-prompt">Close composer</span>
            </summary>

            <ResponseComposer {endpoint} onPost={postComment} blockedReason={composerBlockedReason} />
        </details>
    {/if}

    {#snippet renderResponses(responses: CommentThread[], inheritedThreadFull?: boolean)}
        {#each responses as thread (thread.comment.id)}
            {@const { comment, replies } = thread}
            {@const author = comment.name ?? "Anonymous"}
            {@const replyFormOpen = replyForms[comment.id] === true}
            {@const repliesCollapsed = collapsedReplies[comment.id] === true}
            {@const replyCountLabel = replies.length === 1 ? "1 reply" : `${replies.length} replies`}
            {@const threadFull = inheritedThreadFull ?? (countThreadComments(thread) >= MAX_THREAD_COMMENTS)}
            {@const blockedReason = composerBlockedReason ?? (threadFull ? THREAD_LIMIT_REACHED : undefined)}
            {@const formStarted = replyForms[comment.id] !== undefined}
            {@const canReply = comment.depth < MAX_COMMENT_DEPTH && (!blockedReason || formStarted)}
            <li class="response-item">
                <div class="response-row">
                    <ResponseAvatar responseId={comment.id} />
                    <div>
                        <div class="response-heading">
                            <strong>{author}</strong>
                            <time datetime={comment.createdAt}>{formatPostDate(comment.createdAt)}</time>
                        </div>
                        <p class="response-body">{comment.body}</p>

                        {#if canReply || replies.length}
                            <div class="reply-actions">
                                {#if canReply}
                                    <button
                                        type="button"
                                        class="reply-action"
                                        aria-label={replyFormOpen ? `Close reply to ${author}` : `Reply to ${author}`}
                                        aria-expanded={replyFormOpen}
                                        aria-controls={`reply-form-${comment.id}`}
                                        onclick={() => toggleReplyForm(comment.id)}
                                    >
                                        {replyFormOpen ? "Close reply" : "Reply"}
                                    </button>
                                {/if}
                                {#if replies.length}
                                    <button
                                        type="button"
                                        class="reply-action"
                                        aria-expanded={!repliesCollapsed}
                                        aria-controls={`replies-${comment.id}`}
                                        onclick={() => (collapsedReplies[comment.id] = !repliesCollapsed)}
                                    >
                                        {repliesCollapsed ? `Show ${replyCountLabel}` : "Hide replies"}
                                    </button>
                                {/if}
                            </div>
                        {/if}

                        {#if inheritedThreadFull === undefined && threadFull && !composerBlockedReason}
                            <p class="feedback">{THREAD_LIMIT_REACHED}</p>
                        {/if}

                        {#if canReply}
                            <div id={`reply-form-${comment.id}`} hidden={!replyFormOpen}>
                                {#if formStarted}
                                    <ResponseComposer
                                        {endpoint}
                                        onPost={postComment}
                                        parentId={comment.id}
                                        {blockedReason}
                                    />
                                {/if}
                            </div>
                        {/if}
                    </div>
                </div>

                {#if replies.length}
                    <ol class="replies" id={`replies-${comment.id}`} aria-label="Replies" hidden={repliesCollapsed}>
                        {@render renderResponses(replies, threadFull)}
                    </ol>
                {/if}
            </li>
        {/each}
    {/snippet}

    <div class="thread">
        {#if availability === "loading"}
            <p class="feedback" role="status">Loading responses…</p>
        {:else if serviceClosed}
            <p class="feedback" role="status">{serviceClosed}</p>
        {:else if availability === "error"}
            <div class="thread-retry">
                <p class="feedback" role="alert">Couldn't load responses.</p>
                <button class="retry" type="button" onclick={loadComments}>Retry</button>
            </div>
        {:else if !comments.length}
            <p class="feedback">No responses yet.</p>
        {/if}

        {#if threads.length}
            <ol aria-label="Posted responses">
                {@render renderResponses(threads)}
            </ol>
        {/if}
    </div>
</section>

<style>
    section {
        --reply-indent: clamp(0.375rem, 2vw, 0.875rem);

        margin-top: 2.5rem;
    }

    h2 {
        font-size: 1.375rem;
        font-weight: 600;
        line-height: 1.25;
    }

    .response-count {
        color: var(--color-zinc-400);
        font-weight: 400;
    }

    .composer {
        margin-top: 1rem;
    }

    summary {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-height: 2.75rem;
        list-style: none;
        cursor: pointer;
    }

    summary::-webkit-details-marker {
        display: none;
    }

    .composer-prompt {
        color: var(--color-zinc-300);
    }

    .open-prompt {
        flex: 1;
        min-width: 0;
        padding: 0.625rem 0.75rem;
        border-radius: 0.375rem;
        background: var(--color-zinc-900);
    }

    summary:hover .open-prompt {
        background: var(--color-zinc-800);
    }

    summary:hover .close-prompt {
        color: white;
    }

    .composer:not([open]) .close-prompt,
    .composer[open] .open-prompt {
        display: none;
    }

    button:focus-visible,
    summary:focus-visible {
        outline: 2px solid var(--color-zinc-300);
        outline-offset: 3px;
    }

    .thread-retry {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.875rem;
    }

    .feedback {
        color: var(--color-zinc-400);
        font-size: 0.875rem;
    }

    .feedback[role="alert"] {
        color: var(--color-zinc-200);
    }

    .limit-notice {
        margin-top: 1rem;
    }

    .thread {
        margin-top: 1.5rem;
    }

    .retry {
        min-height: 2.75rem;
        color: var(--color-zinc-200);
        font-size: 0.875rem;
        text-decoration: underline;
        text-underline-offset: 0.2em;
        cursor: pointer;
    }

    .retry:hover {
        color: white;
    }

    .response-item {
        padding-block: 1rem;
        border-top: 1px solid var(--color-zinc-800);
        overflow-wrap: anywhere;
    }

    .response-row {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 0.75rem;
    }

    .replies {
        margin-block-start: 0.5rem;
        margin-inline-start: var(--reply-indent);
        padding-inline-start: var(--reply-indent);
        border-inline-start: 1px solid var(--color-zinc-700);
    }

    .replies > .response-item:last-child {
        padding-bottom: 0.125rem;
    }

    .response-heading {
        display: grid;
        font-size: 0.875rem;
    }

    time {
        color: var(--color-zinc-400);
        font-family: var(--font-mono);
        font-size: 0.75rem;
    }

    .response-body {
        margin-top: 0.5rem;
        color: var(--color-zinc-300);
        line-height: 1.65;
        white-space: pre-wrap;
    }

    .reply-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 1rem;
        margin-top: 0.125rem;
    }

    .reply-action {
        min-height: 2.75rem;
        color: var(--color-zinc-400);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
    }

    .reply-action:hover,
    .reply-action[aria-expanded="true"]:focus-visible {
        color: var(--color-zinc-100);
    }
</style>
