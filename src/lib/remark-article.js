import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import readingTime from "reading-time";

/** Add stable heading links and article metadata while Markdown is compiled. */
export default function remarkArticle() {
    /** @param {import('mdast').Root} tree
     * @param {{ data: { fm?: Record<string, unknown> } }} file
     */
    return (tree, file) => {
        const slugger = new GithubSlugger();
        /** @type {{ id: string, title: string, level: number }[]} */
        const headings = [];
        /** @type {string[]} */
        const text = [];

        visit(tree, "heading", (node) => {
            const title = toString(node);
            const id = `section-${slugger.slug(title)}`;
            node.data = {
                ...node.data,
                hProperties: Object.assign({}, node.data?.hProperties, { id, tabIndex: -1 }),
            };
            headings.push({ id, title, level: node.depth });
        });

        // Count visible prose and code, excluding frontmatter and HTML attributes.
        visit(tree, (node) => {
            if (node.type === "text" || node.type === "inlineCode" || node.type === "code") {
                text.push(node.value);
            }
        });

        file.data.fm = {
            ...file.data.fm,
            headings,
            readingMinutes: Math.max(1, Math.ceil(readingTime(text.join(" ")).minutes)),
        };
    };
}
