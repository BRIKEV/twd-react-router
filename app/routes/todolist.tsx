import { Link } from "react-router";
import type { Route } from "./+types/todolist";
import Alert from "~/components/Alert";
import PageHeader from "~/components/PageHeader";
import TodoForm from "~/components/TodoForm";
import TodoItem from "~/components/TodoItem";
import { userContext } from "~/context";
import { loadTodos, todosAction } from "~/loaders/todos";

// Server-side Authentication Middleware
const authMiddleware: Route.MiddlewareFunction = async ({ context }, next) => {
  context.set(userContext, { id: "1", name: "John Doe", email: "john.doe@example.com" });
  return next();
};

export const middleware: Route.MiddlewareFunction[] = [authMiddleware];

export const loader = ({ context }: Route.LoaderArgs) => {
  console.log("Loading the todos for", context.get(userContext)?.name);
  return loadTodos();
};

export const action = ({ request }: Route.ActionArgs) => todosAction({ request });

export function meta({}: Route.MetaArgs) {
  return [{ title: "Todo List" }];
}

export default function TodoListPage({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  const { todos } = loaderData;

  return (
    <>
      <PageHeader path="/todos" title="Todo List" />
      <div className="mx-auto grid max-w-5xl items-start gap-8 px-6 pb-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <TodoForm />
        {todos.length === 0 ? (
          <p className="rounded-lg border border-dashed px-6 py-12 text-center text-muted-foreground">
            No todos yet. Create your first one.
          </p>
        ) : (
          <ul aria-label="Todos" className="space-y-4">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export function ErrorBoundary() {
  return (
    <>
      <PageHeader path="/todos" title="Todo List" />
      <div className="mx-auto max-w-5xl space-y-4 px-6 pb-12">
        <Alert>The todos could not be loaded.</Alert>
        <Link to="/todos" className="font-medium text-link underline underline-offset-4">
          Try again
        </Link>
      </div>
    </>
  );
}
