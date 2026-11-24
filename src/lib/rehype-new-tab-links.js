import { visit } from "unist-util-visit";

/** @typedef {import("unist").Node & { tagName?: string, properties?: Record<string, unknown> }} HtmlNode */

export default function rehypeNewTabLinks() {
    /** @param {HtmlNode} tree */
    return (tree) => {
        visit(tree, (node) => {
            if (node.type !== "element" || node.tagName !== "a" || typeof node.properties?.href !== "string") {
                return;
            }

            node.properties.target = "_blank";
            node.properties.rel = ["noopener", "noreferrer"];
        });
    };
}
