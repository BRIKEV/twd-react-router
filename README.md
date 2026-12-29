# TWD + React Router: a mini tutorial

A small todo app built with [React Router](https://reactrouter.com/) v7 in framework mode, with server rendering, and tested with [TWD (Test While Developing)](https://twd.dev/). Use it to see what TWD gives you, one step at a time.

![TWD sidebar next to a React Router todo page with tabs: a test posts a comment, finds it in the Activity tab, and then all the tests run](docs/twd-sidebar.gif)

Those are real tests, clicking through the real pages in the browser. No backend is running: TWD mocks every request.

| Step | What you get |
|---|---|
| [1. Watch tests in the browser](#1-watch-tests-in-the-browser) | A sidebar next to your app that runs tests while you code |
| [2. Read a test](#2-read-a-test) | Mock the API, mount a route, check the result |
| [3. Run them headlessly](#3-run-them-headlessly) | The same tests in the terminal, ready for CI |
| [4. Contract testing](#4-contract-testing) | Mocks that cannot drift from your OpenAPI spec |
| [5. Code coverage](#5-code-coverage) | Which lines your tests never reach |
| [6. Video of a test](#6-video-of-a-test) | A clip for whoever reviews your pull request |
| [7. All of it in CI](#7-all-of-it-in-ci) | Two short GitHub Actions workflows |

## Start

```sh
npm install
npm run dev
```

Open <http://localhost:5173/testing>. The TWD sidebar is on the left.

You don't need an API to run the tests. To use the app by hand, run `npm run serve:dev` instead and open <http://localhost:5173>: it also starts a JSON Server on port 3001.

## 1. Watch tests in the browser

In the sidebar:

- Press **Run All**, or the play button next to one test.
- Set **Speed** to 300 or 600 ms to follow each step.
- Click through the log of a test to see every query, event and assertion.

Now edit [`app/twd-tests/todoList.twd.test.tsx`](app/twd-tests/todoList.twd.test.tsx) and save. The page reloads with your change, ready to run again.

The setup has two parts. The first is a plugin in [`vite.config.ts`](vite.config.ts), which only runs in the dev server:

```ts
twd({
  testFilePattern: '/**/*.twd.test.{ts,tsx}',
  rootSelector: '[data-testid="testing-page"]', // where screenDom searches
  search: true, // filter box
  pace: true, // speed selector
}),
```

The second is specific to framework mode. The plugin normally adds its script to `index.html`, but here React Router renders the HTML and there is no such file. So [`app/entry.client.tsx`](app/entry.client.tsx) starts TWD:

```ts
if (import.meta.env.DEV) {
  import("virtual:twd/init");
}
```

If your app has no `entry.client.tsx`, create it with `npx react-router reveal entry.client`. For TypeScript, declare the module as in [`app/twd.d.ts`](app/twd.d.ts).

A `<script>` tag in `root.tsx` also loads TWD, but it can run before React Refresh is ready. When that happens, the test files fail to load and the sidebar does not appear. The client entry always runs after it.

`server.warmup` and `optimizeDeps` in `vite.config.ts` prepare TWD and the tests when the server starts. Vite cannot find them by itself, because they are imported from a virtual module, and finding them late can reload the page during a run.

## 2. Read a test

Most tests have three parts: mock, act and check. This is a shorter version of one in `todoList.twd.test.tsx`:

```tsx
beforeEach(async () => {
  await setupReactRoot(); // clears the mocks and gives a new React root
});

it("should delete a todo", async () => {
  // 1. Mock the API, always before the route renders
  await mockTodos(todoListMock);
  await twd.mockRequest("deleteTodo", {
    method: "DELETE",
    url: "http://localhost:3001/api/todos/1",
    response: {},
    status: 200,
  });

  // 2. Render the route and use the page as a person would
  renderRoutes([todosRoute], "/todos");
  const deleteButton = await screenDom.findByRole("button", { name: "Delete Learn TWD" });
  await userEvent.click(deleteButton);

  // 3. Check what happened
  await twd.waitForRequest("deleteTodo");
});
```

The queries come from [Testing Library](https://testing-library.com/docs/queries/about/), so they find elements by role, label or text.

### Why the tests run at /testing

In framework mode, loaders and actions run on the server. TWD runs in the browser and mocks the requests of the browser, so it cannot mock the ones of a real page. The tests mount the routes instead:

- [`/testing`](app/routes/testing-page.tsx) is a route with an empty container.
- `setupReactRoot()`, in [`app/twd-tests/utils.tsx`](app/twd-tests/utils.tsx), opens it and creates a React root there.
- `renderRoutes()` renders the routes with [`createRoutesStub`](https://reactrouter.com/api/utils/createRoutesStub), React Router's own tool for tests. It runs loaders and actions in the browser, with a router that keeps its URL in memory.

You choose where the data comes from. The home page has no API, so its test returns an object:

```tsx
renderRoutes(
  [{ path: "/", Component: Home, loader: () => ({ title: "Hello from a stub" }) }],
  "/"
);
```

The todos page uses the same loader and action as the real route, and TWD mocks the API behind them. This also tests the request body, the error handling and the list that loads again after an action:

```tsx
const todosRoute = {
  path: "/todos",
  Component: TodoListPage,
  ErrorBoundary,
  loader: loadTodos,
  action: todosAction,
};
```

Nested routes work in the same way. [`todoDetails.twd.test.tsx`](app/twd-tests/todoDetails.twd.test.tsx) renders the todo page with its three tabs, each one a child route:

```tsx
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
```

Posting a comment runs the action, then the loader of the parent, so the number in the tab changes too:

![React Router todo page in a TWD recording: a new comment shows as sending, the Comments tab goes from 2 to 3, and the Activity tab lists it](docs/todo-comments.gif)

With the whole tree in the test, you can also check that when the activity fails to load, only that tab shows an error.

Three details to know:

- Import loaders and actions from their own file, here in [`app/loaders`](app/loaders). React Router removes the `loader` and `action` exports from route modules in the browser, so a test cannot import them from `app/routes`.
- After an action that works, React Router runs the loaders again. To see the result in the page, mock the `GET` with the new data before you submit.

- `twd.visit("/testing")` leaves the page and comes back, through a URL that does not exist. Keep a catch-all route like [`not-found.tsx`](app/routes/not-found.tsx) to answer it. Without one, React Router shows the error boundary of `root.tsx`, which replaces the whole `<html>` element, and the sidebar ends up on top of the page.

These tests do not cover server rendering or the route `middleware`.

More: [writing tests](https://twd.dev/writing-tests) and [API mocking](https://twd.dev/api-mocking).

## 3. Run them headlessly

```sh
npm run test:ci
```

[`twd-cli`](https://twd.dev/ci-execution) starts the dev server, runs the tests in headless Chrome and stops the server. It writes a report to `.twd/report/index.html`.

Some useful options:

```sh
# Only the tests whose name matches
npx twd-cli run --test "add a comment"

# Look for flaky tests: slow down the CPU and repeat
npx twd-cli run --cpu-throttle 6 --repeat 5
```

Lint the tests in seconds, without a browser:

```sh
npm run lint:twd
```

## 4. Contract testing

A mock can be wrong and the test still passes. To avoid that, `twd-cli` checks every mock against [`contracts/todos-3.0.json`](contracts/todos-3.0.json), the OpenAPI spec of the API.

Try it. In [`app/twd-tests/mocks/todoList.json`](app/twd-tests/mocks/todoList.json), add a field to the first todo that the API does not have:

```diff
  "id": "1",
+ "rocket": true,
  "title": "Learn TWD",
```

Run `npm run test:ci` again. The tests still pass, but the run now fails:

```
MOCK ✗ GET /todos (200) — mock "getTodos" — in "Todo List Page > should display the todo list"
    → response[0].rocket: unexpected property "rocket"
```

The setup is in [`twd.config.json`](twd.config.json):

```json
"contracts": [
  {
    "source": "./contracts/todos-3.0.json",
    "baseUrl": "http://localhost:3001/api",
    "mode": "error",
    "strict": true
  }
]
```

You will also see warnings (⚠) for responses the spec does not describe, such as the 500 errors of the tests. They don't fail the run.

More: [contract testing](https://twd.dev/contract-testing).

## 5. Code coverage

`npm run test:ci` also collects coverage. Print it, or open it as a page:

```sh
npm run collect:coverage:text
npm run collect:coverage:html   # then open coverage/index.html
```

Look at the uncovered lines rather than the total. In `app/loaders/todos.ts` they show the answer to a failed delete, which has no test yet: a good first one to write yourself.

More: [coverage](https://twd.dev/coverage).

## 6. Video of a test

```sh
npx twd-cli run --record --test "add a comment"
```

This needs [ffmpeg](https://ffmpeg.org/) 8 or later. You get one clip per test in `.twd/report/recordings/`, without the sidebar.

In a pull request, add the `record` label. The recording workflow then records the tests the branch added and comments a link to the videos. See it in [#1](https://github.com/BRIKEV/twd-react-router/pull/1).

The size and speed of the clips are under `record` in `twd.config.json`.

More: [recording](https://twd.dev/recording).

## 7. All of it in CI

| Workflow | When it runs | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | Pushes and pull requests to `main` | Lints and runs the tests, comments the contract report on the pull request and prints the coverage |
| [`twd-record.yml`](.github/workflows/twd-record.yml) | A pull request gets the `record` label | Records the tests the branch added and comments a link to the videos |

## Project structure

```
contracts/               # OpenAPI spec the mocks are checked against
app/
├── api/                 # API client
├── loaders/             # Loaders and actions, shared by the routes and the tests
├── routes/              # Layout, Home, Todos, the todo tabs, 404 and the empty /testing page
├── components/          # Forms, lists and shadcn/ui components
├── entry.client.tsx     # Hydrates the app and starts TWD in development
├── routes.ts            # Route table
└── twd-tests/           # TWD tests, their mocks and the render helpers
data/                    # JSON Server data and activity log
twd.config.json          # twd-cli: dev server, contracts, coverage and recording
```

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Builds for production, without TWD or its service worker |
| `npm run start` | Serves the production build |
| `npm run typecheck` | Generates the route types and type-checks the project |
| `npm run serve` | Starts only the JSON Server |

## Learn more

- [TWD documentation](https://twd.dev/)
- [TWD with React Router](https://twd.dev/frameworks#react-router-framework-mode)
- [React Router documentation](https://reactrouter.com/)
- The same idea in other frameworks: [VanJS](https://github.com/BRIKEV/twd-vanjs-example), [Vue](https://github.com/BRIKEV/twd-vue-example), [Solid](https://github.com/BRIKEV/twd-solid-example) and [Nuxt](https://github.com/BRIKEV/twd-nuxt-example)
