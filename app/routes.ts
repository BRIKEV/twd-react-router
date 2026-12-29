import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/app-layout.tsx", [
    index("routes/home.tsx"),
    route("todos", "routes/todolist.tsx"),
  ]),
  // Outside the layout: the empty page the tests render into.
  route("testing", "routes/testing-page.tsx"),
] satisfies RouteConfig;
