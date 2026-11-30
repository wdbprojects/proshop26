import sanitizeHtml from "sanitize-html";

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "em", "ul", "ol", "li"],
  allowedAttributes: {},
};

export const sanitizeRichText = (html: string) => {
  return sanitizeHtml(html, OPTIONS).trim();
};

export const richTextLength = (html: string) => {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, "")
    .trim().length;
};
