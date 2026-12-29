import { Link, useFetcher } from "react-router";
import Alert from "~/components/Alert";
import { Button } from "~/components/ui/button";
import type { Todo } from "~/api/todos";

export default function TodoItem({ todo }: { todo: Todo }) {
  const fetcher = useFetcher<{ error: string }>();
  const isDeleting = fetcher.state !== "idle";

  return (
    <li className="space-y-4 rounded-lg border bg-card p-6">
      <div>
        <h3 className="text-xl font-semibold">
          <Link to={`/todos/${todo.id}`} className="underline-offset-4 hover:underline">
            {todo.title}
          </Link>
        </h3>
        <p className="mt-2 text-muted-foreground">{todo.description}</p>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-sm text-muted-foreground">Date: {todo.date}</span>
        <fetcher.Form method="DELETE" action="/todos">
          <input type="hidden" name="id" value={todo.id} />
          <Button type="submit" variant="outline" size="sm" disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Delete"}
            <span className="sr-only"> {todo.title}</span>
          </Button>
        </fetcher.Form>
      </div>
      {!isDeleting && fetcher.data?.error && <Alert>{fetcher.data.error}</Alert>}
    </li>
  );
}
