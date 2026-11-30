const BLOCK_TAGS = /<\s*(p|ul|ol|li|br)\b/i;

const escapeHtml = (text: string) => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

export const toHtml = (value: string) => {
  if (!value) return "";
  if (BLOCK_TAGS.test(value)) return value;
  return value
    .split(/\n+/)
    .map((line) => {
      return line.trim();
    })
    .filter(Boolean)
    .map((line) => {
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("");
};

export const richTextLength = (html: string) => {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim().length;
};
