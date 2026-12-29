import { cn } from "~/lib/utils";
import { formatDateTime } from "~/lib/format";

interface CommentItemProps {
  author: string;
  text: string;
  /** Missing while the comment is being sent. */
  createdAt?: string;
}

export default function CommentItem({ author, text, createdAt }: CommentItemProps) {
  return (
    <li
      className={cn(
        "flex gap-4 rounded-lg border bg-card p-5",
        !createdAt && "border-dashed opacity-60"
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-hero font-semibold"
      >
        {author.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-semibold">{author}</span>
          <span className="font-mono text-xs text-muted-foreground">
            {createdAt ? formatDateTime(createdAt) : "Sending..."}
          </span>
        </p>
        <p className="mt-1 wrap-anywhere text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
