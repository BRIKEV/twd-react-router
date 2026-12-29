import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import { addCommentAction, loadActivity, loadTodo } from "~/loaders/todo";
import TodoPage, { ErrorBoundary as TodoError } from "~/routes/todo";
import TodoActivity, { ErrorBoundary as ActivityError } from "~/routes/todo-activity";
import TodoComments from "~/routes/todo-comments";
import TodoDetails from "~/routes/todo-details";
import activityMock from "./mocks/activity.json";
import commentsMock from "./mocks/comments.json";
import todoListMock from "./mocks/todoList.json";
import { renderRoutes, setupReactRoot } from "./utils";

const API = "http://localhost:3001/api";

// The same tree as in app/routes.ts
const todoRoute = {
  path: "/todos/:todoId",
  Component: TodoPage,
  ErrorBoundary: TodoError,
  loader: loadTodo,
  children: [
    { index: true as const, Component: TodoDetails },
    { path: "comments", Component: TodoComments, action: addCommentAction },
    {
      path: "activity",
      Component: TodoActivity,
      ErrorBoundary: ActivityError,
      loader: loadActivity,
    },
  ],
};

const newComment = {
  id: "3",
  todoId: "1",
  author: "Linus",
  text: "I will write the first test today.",
  createdAt: "2024-12-04T10:15:00.000Z",
};

const mockComments = (response: typeof commentsMock) =>
  twd.mockRequest("getComments", { method: "GET", url: `${API}/comments`, response, status: 200 });

const mockActivity = (response: typeof activityMock) =>
  twd.mockRequest("getActivity", { method: "GET", url: `${API}/activity`, response, status: 200 });

const mockCreateComment = () =>
  twd.mockRequest("createComment", {
    method: "POST",
    url: `${API}/comments`,
    response: newComment,
    status: 201,
    delay: 800, // time to see the comment being sent
  });

async function writeComment() {
  await userEvent.type(await screenDom.findByLabelText("Name"), newComment.author);
  await userEvent.type(await screenDom.findByLabelText("Comment"), newComment.text);
}

describe("Todo Details Page", () => {
  beforeEach(async () => {
    await setupReactRoot();
    await twd.mockRequest("getTodo", {
      method: "GET",
      url: `${API}/todos/1`,
      response: todoListMock[0],
      status: 200,
    });
    await mockComments(commentsMock);
    await mockActivity(activityMock);
  });

  it("should show the details, comments and activity in tabs", async () => {
    renderRoutes([todoRoute], "/todos/1");

    twd.should(await screenDom.findByRole("heading", { name: "Learn TWD" }), "be.visible");
    twd.should(await screenDom.findByText("Grace: I added the link to the docs."), "be.visible");

    await userEvent.click(await screenDom.findByRole("link", { name: "Comments 2" }));
    twd.should(
      await screenDom.findByText("The sidebar tutorial is a good place to start."),
      "be.visible"
    );

    await userEvent.click(await screenDom.findByRole("link", { name: "Activity" }));
    twd.should(await screenDom.findByText("Ada added a comment"), "be.visible");
    twd.should(await screenDom.findByText("Todo created"), "be.visible");
    twd.should(
      await screenDom.findByRole("link", { name: "Activity" }),
      "have.attr",
      "aria-current",
      "page"
    );
  });

  it("should add a comment and log it in the activity", async () => {
    await mockCreateComment();
    renderRoutes([todoRoute], "/todos/1/comments");

    await writeComment();
    await mockComments([newComment, ...commentsMock]);
    await userEvent.click(await screenDom.findByRole("button", { name: "Post comment" }));

    // The comment is in the list before the API answers
    twd.should(await screenDom.findByText("Sending..."), "be.visible");
    twd.should(await screenDom.findByRole("button", { name: "Posting..." }), "be.disabled");

    const { request } = await twd.waitForRequest("createComment");
    expect(request).to.deep.equal({
      todoId: "1",
      author: newComment.author,
      text: newComment.text,
    });
    twd.should(await screenDom.findByRole("link", { name: "Comments 3" }), "be.visible");
    twd.should(await screenDom.findByText("4 Dec 2024, 10:15"), "be.visible");

    await mockActivity([
      {
        id: "comments-3",
        todoId: "1",
        type: "comment",
        text: "Linus added a comment",
        createdAt: newComment.createdAt,
      },
      ...activityMock,
    ]);
    await userEvent.click(await screenDom.findByRole("link", { name: "Activity" }));
    twd.should(await screenDom.findByText("Linus added a comment"), "be.visible");
  });

  it("should explain what is missing in a comment", async () => {
    await mockCreateComment();
    renderRoutes([todoRoute], "/todos/1/comments");

    await userEvent.click(await screenDom.findByRole("button", { name: "Post comment" }));
    twd.should(await screenDom.findByText("Tell us your name"), "be.visible");
    twd.should(await screenDom.findByText("Write a comment first"), "be.visible");

    const name = await screenDom.findByLabelText("Name");
    await twd.waitFor(() => twd.should(name, "be.focused"));
    await userEvent.type(name, newComment.author);
    await userEvent.click(await screenDom.findByRole("button", { name: "Post comment" }));

    await twd.waitFor(() => {
      expect(screenDom.queryByText("Tell us your name")).to.equal(null);
      twd.should(screenDom.getByText("Write a comment first"), "be.visible");
    });
    twd.should(name, "have.value", newComment.author);
    expect(twd.getRequestCount("createComment")).to.equal(0);
  });

  it("should keep the comment when the API fails, and send it again", async () => {
    await twd.mockRequest("createComment", {
      method: "POST",
      url: `${API}/comments`,
      response: null,
      status: 500,
    });
    renderRoutes([todoRoute], "/todos/1/comments");

    await writeComment();
    await userEvent.click(await screenDom.findByRole("button", { name: "Post comment" }));

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", "The comment was not saved. Please try again.");
    const text = await screenDom.findByLabelText("Comment");
    twd.should(text, "have.value", newComment.text);

    await mockCreateComment();
    await mockComments([newComment, ...commentsMock]);
    await userEvent.click(await screenDom.findByRole("button", { name: "Post comment" }));

    twd.should(await screenDom.findByRole("link", { name: "Comments 3" }), "be.visible");
    await twd.waitFor(() => twd.should(text, "have.value", ""));
  });

  it("should keep the other tabs when the activity cannot be loaded", async () => {
    await twd.mockRequest("getActivity", {
      method: "GET",
      url: `${API}/activity`,
      response: null,
      status: 500,
    });
    renderRoutes([todoRoute], "/todos/1");

    await userEvent.click(await screenDom.findByRole("link", { name: "Activity" }));
    twd.should(
      await screenDom.findByRole("alert"),
      "have.text",
      "The activity could not be loaded."
    );

    await userEvent.click(await screenDom.findByRole("link", { name: "Comments 2" }));
    twd.should(await screenDom.findByText("I added the link to the docs."), "be.visible");
  });
});
