import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import TodoListPage, { ErrorBoundary } from "~/routes/todolist";
import { loadTodos, todosAction } from "~/loaders/todos";
import todoListMock from "./mocks/todoList.json";
import { renderRoutes, setupReactRoot } from "./utils";

const API = "http://localhost:3001/api";

const todosRoute = {
  path: "/todos",
  Component: TodoListPage,
  ErrorBoundary,
  loader: loadTodos,
  action: todosAction,
};

const mockTodos = (response: typeof todoListMock) =>
  twd.mockRequest("getTodos", { method: "GET", url: `${API}/todos`, response, status: 200 });

const newTodo = {
  title: "Learn nested routes",
  description: "Read the routing guide",
  date: "2026-05-20",
};

async function fillForm() {
  await userEvent.type(await screenDom.findByLabelText("Title"), newTodo.title);
  await userEvent.type(await screenDom.findByLabelText("Description"), newTodo.description);
  await userEvent.type(await screenDom.findByLabelText("Date"), newTodo.date);
}

describe("Todo List Page", () => {
  beforeEach(async () => {
    await setupReactRoot();
  });

  it("should display the todo list", async () => {
    await mockTodos(todoListMock);
    renderRoutes([todosRoute], "/todos");

    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
    twd.should(await screenDom.findByText("Date: 2024-12-20"), "be.visible");
    twd.should(await screenDom.findByRole("heading", { name: "Build Todo App" }), "be.visible");
    twd.should(await screenDom.findByText("Date: 2024-12-25"), "be.visible");
  });

  it("should create a todo", async () => {
    await mockTodos([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: `${API}/todos`,
      response: { id: "3", ...newTodo },
      status: 201,
    });
    renderRoutes([todosRoute], "/todos");
    twd.should(await screenDom.findByText("No todos yet. Create your first one."), "be.visible");

    await fillForm();
    // React Router runs the loader again after the action
    await mockTodos([{ id: "3", ...newTodo }]);
    await userEvent.click(await screenDom.findByRole("button", { name: "Create Todo" }));

    const { request } = await twd.waitForRequest("createTodo");
    expect(request).to.deep.equal(newTodo);
    twd.should(await screenDom.findByRole("heading", { name: newTodo.title }), "be.visible");
    const title = await screenDom.findByLabelText("Title");
    await twd.waitFor(() => twd.should(title, "have.value", ""));
  });

  it("should not send an empty form", async () => {
    await mockTodos([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: `${API}/todos`,
      response: { id: "3", ...newTodo },
      status: 201,
    });
    renderRoutes([todosRoute], "/todos");

    await userEvent.click(await screenDom.findByRole("button", { name: "Create Todo" }));

    twd.should(await screenDom.findByText("Title is required"), "be.visible");
    twd.should(await screenDom.findByText("Description is required"), "be.visible");
    twd.should(await screenDom.findByText("Date is required"), "be.visible");
    expect(twd.getRequestCount("createTodo")).to.equal(0);
  });

  it("should keep the form when the todo is not created", async () => {
    await mockTodos([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: `${API}/todos`,
      response: null,
      status: 500,
    });
    renderRoutes([todosRoute], "/todos");

    await fillForm();
    await userEvent.click(await screenDom.findByRole("button", { name: "Create Todo" }));

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", "The todo was not created. Please try again.");
    twd.should(await screenDom.findByLabelText("Title"), "have.value", newTodo.title);
  });

  it("should delete a todo", async () => {
    await mockTodos(todoListMock);
    await twd.mockRequest("deleteTodo", {
      method: "DELETE",
      url: `${API}/todos/1`,
      response: {},
      status: 200,
    });
    renderRoutes([todosRoute], "/todos");

    const deleteButton = await screenDom.findByRole("button", { name: "Delete Learn TWD" });
    await mockTodos(todoListMock.slice(1));
    await userEvent.click(deleteButton);

    await twd.waitForRequest("deleteTodo");
    await twd.waitFor(() => {
      expect(screenDom.queryByRole("heading", { name: "Learn TWD" })).to.equal(null);
    });
    twd.should(await screenDom.findByRole("heading", { name: "Build Todo App" }), "be.visible");
  });

  it("should show an error when the todos cannot be loaded", async () => {
    await twd.mockRequest("getTodos", {
      method: "GET",
      url: `${API}/todos`,
      response: null,
      status: 500,
    });
    renderRoutes([todosRoute], "/todos");

    twd.should(await screenDom.findByRole("alert"), "have.text", "The todos could not be loaded.");

    await mockTodos(todoListMock);
    await userEvent.click(await screenDom.findByRole("link", { name: "Try again" }));
    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
  });
});
