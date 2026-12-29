import { data, redirect, type ActionFunctionArgs } from "react-router";
import { createTodo, deleteTodo, fetchTodos } from "~/api/todos";

// The route modules export these as their loader and action, so on a real page
// they run on the server. They live here because React Router removes server
// exports from route modules in the browser, and the tests need to import them.

export async function loadTodos() {
  return { todos: await fetchTodos() };
}

export async function todosAction({ request }: Pick<ActionFunctionArgs, "request">) {
  const formData = await request.formData();

  switch (request.method.toUpperCase()) {
    case "POST": {
      const newTodo = {
        title: String(formData.get("title")),
        description: String(formData.get("description")),
        date: String(formData.get("date")),
      };
      try {
        await createTodo(newTodo);
      } catch {
        return data(
          { error: "The todo was not created. Please try again." },
          { status: 502 }
        );
      }
      return redirect("/todos");
    }
    case "DELETE": {
      try {
        await deleteTodo(String(formData.get("id")));
      } catch {
        return data(
          { error: "The todo was not deleted. Please try again." },
          { status: 502 }
        );
      }
      return redirect("/todos");
    }
    default:
      return data({ error: "Method not allowed" }, { status: 405 });
  }
}
