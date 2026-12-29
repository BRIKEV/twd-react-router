import { isRouteErrorResponse, Link, NavLink, Outlet, useOutletContext } from "react-router";
import type { Route } from "./+types/todo";
import type { Comment } from "~/api/comments";
import type { Todo } from "~/api/todos";
import Alert from "~/components/Alert";
import PageHeader from "~/components/PageHeader";
import { cn } from "~/lib/utils";
import { loadTodo } from "~/loaders/todo";

export const loader = ({ params }: Route.LoaderArgs) => loadTodo({ params });

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.todo.title ?? "Todo" }];
}

interface TodoContext {
  todo: Todo;
  comments: Comment[];
}

/** The todo and its comments, for the tab rendered in the outlet. */
export const useTodo = () => useOutletContext<TodoContext>();

const tabClass = ({ isActive, isPending }: { isActive: boolean; isPending: boolean }) =>
  cn(
    "-mb-px flex items-center gap-2 border-b-2 border-transparent px-4 py-3 font-medium text-muted-foreground transition-colors hover:text-foreground",
    isActive && "border-ring text-foreground",
    isPending && "animate-pulse border-border"
  );

export default function TodoPage({
  loaderData,
  params,
}: Pick<Route.ComponentProps, "loaderData" | "params">) {
  const { todo, comments } = loaderData;

  return (
    <>
      <PageHeader path={`/todos/${params.todoId}`} title={todo.title}>
        <Link
          to="/todos"
          className="mt-3 inline-block text-sm font-medium text-link underline-offset-4 hover:underline"
        >
          Back to all todos
        </Link>
      </PageHeader>
      <div className="mx-auto max-w-5xl px-6 pb-12">
        <nav aria-label="Todo sections" className="flex border-b">
          <NavLink to="." end className={tabClass}>
            Details
          </NavLink>
          <NavLink to="comments" className={tabClass}>
            Comments
            <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-xs text-foreground">
              {comments.length}
            </span>
          </NavLink>
          <NavLink to="activity" className={tabClass}>
            Activity
          </NavLink>
        </nav>
        <div className="pt-8">
          <Outlet context={{ todo, comments } satisfies TodoContext} />
        </div>
      </div>
    </>
  );
}

export function ErrorBoundary({ error }: Pick<Route.ErrorBoundaryProps, "error">) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <>
      <PageHeader path="/todos/:todoId" title={notFound ? "Todo not found" : "Todo"} />
      <div className="mx-auto max-w-5xl space-y-4 px-6 pb-12">
        {notFound ? (
          <p className="text-muted-foreground">It may have been deleted.</p>
        ) : (
          <Alert>The todo could not be loaded.</Alert>
        )}
        <Link to="/todos" className="font-medium text-link underline underline-offset-4">
          Back to all todos
        </Link>
      </div>
    </>
  );
}
