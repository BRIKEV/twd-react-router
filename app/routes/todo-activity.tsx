import { MessageSquare, Plus } from "lucide-react";
import type { Route } from "./+types/todo-activity";
import Alert from "~/components/Alert";
import { formatDateTime } from "~/lib/format";
import { loadActivity } from "~/loaders/todo";

export const loader = ({ params }: Route.LoaderArgs) => loadActivity({ params });

const icons = { created: Plus, comment: MessageSquare };

export default function TodoActivity({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  const { activity } = loaderData;

  if (activity.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-6 py-12 text-center text-muted-foreground">
        Nothing has happened yet.
      </p>
    );
  }

  return (
    <ol aria-label="Activity" className="ml-4 space-y-8 border-l">
      {activity.map(({ id, type, text, createdAt }) => {
        const Icon = icons[type];
        return (
          <li key={id} className="relative pl-8">
            <span
              aria-hidden="true"
              className="absolute top-0 -left-4 flex size-8 items-center justify-center rounded-full border bg-card text-link"
            >
              <Icon className="size-4" />
            </span>
            <p className="pt-1 font-medium">{text}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {formatDateTime(createdAt)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

// Only this tab fails: the header and the other tabs belong to the parent route.
export function ErrorBoundary() {
  return <Alert>The activity could not be loaded.</Alert>;
}
