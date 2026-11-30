export const formatPrice = (cents: number, currency: string) => {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  });
};

/* ImageKit resizes on the fly with ?tr=w-<width>. A product photo in a grid only needs ~400px, not the full original. If images stop loading, remove the tr part first. */
export const imageUrl = (url: string, width: number) => {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tr=w-${width}`;
};

export const htmlToText = (html: string) => {
  if (!/<\s*(p|ul|ol|li|br)\b/i.test(html)) return html;
  return html
    .replace(/<\/p>\s*<\/li>/gi, "</li>")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/(p|li)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};
