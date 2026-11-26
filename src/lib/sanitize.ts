import sanitizeHtml from "sanitize-html";

/** Makale içeriğinden script, olay öznitelikleri vb. her şeyi temizler. */
export function cleanHtml(html: string): string {
  return sanitizeHtml(html || "", {
    allowedTags: [
      "p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4",
      "blockquote", "ul", "ol", "li", "a", "img", "figure", "figcaption", "hr",
    ],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      div: "p",
      h1: "h2",
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
    },
  });
}

export function plainText(html: string): string {
  return sanitizeHtml(html || "", { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
