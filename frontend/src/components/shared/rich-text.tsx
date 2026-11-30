import { toHtml } from "@/lib/rich-text";
import { cn } from "cn";

// the HTML was sanitized by the API when it was saved, and only admins can write it
const RichText = ({
  html,
  className,
}: {
  html: string;
  className?: string;
}) => {
  return (
    <div
      className={cn("rich-text", className)}
      dangerouslySetInnerHTML={{ __html: toHtml(html) }}
    />
  );
};

export default RichText;
