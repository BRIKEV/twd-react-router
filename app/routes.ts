import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/app-layout.tsx", [
    index("routes/home.tsx"),
    route("todos", "routes/todolist.tsx"),
    route("todos/:todoId", "routes/todo.tsx", [
      index("routes/todo-details.tsx"),
      route("comments", "routes/todo-comments.tsx"),
      route("activity", "routes/todo-activity.tsx"),
    ]),
    route("*", "routes/not-found.tsx"),
  ]),
  // Outside the layout: the empty page the tests render into.
  route("testing", "routes/testing-page.tsx"),
] satisfies RouteConfig;
