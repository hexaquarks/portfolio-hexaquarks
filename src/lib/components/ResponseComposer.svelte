<script lang="ts">
    import { MAX_COMMENT_BODY_LENGTH, MAX_COMMENT_NAME_LENGTH, type CommentInput, validateComment } from "$lib/comments";

    let { endpoint, onPost, parentId = null, blockedReason }: {
        endpoint: string;
        onPost: (draft: CommentInput) => Promise<string | undefined>;
        parentId?: number | null;
        blockedReason?: string;
    } = $props();

    const formId = $props.id();
    const isReply = $derived(parentId !== null);
    const submitLabel = $derived(isReply ? "Post reply" : "Post response");

    let name = $state("");
    let body = $state("");
    let isPosting = $state(false);
    let postError = $state("");
    let postFeedback = $state("");

    function clearPostFeedback() {
        postError = "";
        postFeedback = "";
    }

    async function submit(event: SubmitEvent) {
        event.preventDefault();

        if (isPosting || blockedReason) {
            return;
        }

        clearPostFeedback();

        let draft: CommentInput;
        try {
            draft = validateComment({ name, body, parentId });
        } catch (error) {
            postError = error instanceof Error ? error.message : "Enter a response.";
            return;
        }

        isPosting = true;
        try {
            const failure = await onPost(draft);
            if (failure) {
                postError = failure;
                return;
            }

            body = "";
            postFeedback = isReply ? "Reply posted." : "Response posted.";
        } finally {
            isPosting = false;
        }
    }
</script>

<form method="post" action={endpoint} onsubmit={submit} oninput={clearPostFeedback} class:reply={isReply}>
    <div class="field name-field">
        <label for={`${formId}-name`}>Name <span>(optional)</span></label>
        <input
            id={`${formId}-name`}
            name="name"
            autocomplete="name"
            maxlength={MAX_COMMENT_NAME_LENGTH}
            readonly={isPosting}
            bind:value={name}
        />
    </div>

    <div class="field">
        <label for={`${formId}-body`}>Message</label>
        <textarea
            id={`${formId}-body`}
            name="body"
            rows={isReply ? 3 : 4}
            required
            maxlength={MAX_COMMENT_BODY_LENGTH}
            readonly={isPosting}
            bind:value={body}
        ></textarea>
    </div>

    <div class="actions">
        <button type="submit" disabled={isPosting || !!blockedReason} aria-busy={isPosting}>
            {isPosting ? "Posting…" : submitLabel}
        </button>
        <span class="feedback" role="status">{postFeedback}</span>
    </div>

    {#if postError}
        <p class="feedback" role="alert">{postError}</p>
    {/if}
    {#if blockedReason}
        <p class="feedback" role="status">{blockedReason}</p>
    {/if}
</form>

<style>
    form {
        display: grid;
        gap: 1rem;
        padding: 1rem 0.875rem 0.875rem;
    }

    .reply {
        padding: 0.5rem 0 0.25rem;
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

    .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.875rem;
    }

    button {
        min-height: 2.75rem;
        padding-inline: 1rem;
        border-radius: 0.375rem;
        background: var(--color-zinc-200);
        color: var(--color-zinc-950);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
    }

    button:hover:not(:disabled) {
        background: white;
    }

    button:disabled {
        opacity: 0.65;
        cursor: default;
    }

    button[aria-busy="true"] {
        cursor: wait;
    }

    .feedback {
        color: var(--color-zinc-400);
        font-size: 0.875rem;
    }

    .feedback[role="alert"] {
        color: var(--color-zinc-200);
    }
</style>
