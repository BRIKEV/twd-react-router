# TWD Project Patterns

## Project Configuration

- **Framework**: React + React Router v7 (framework mode, SSR)
- **Vite base path**: /
- **Dev server port**: 5173
- **App URL**: http://localhost:5173/testing
- **Dev command**: npm run dev
- **Default branch**: main
- **Entry point**: app/entry.client.tsx (loads `virtual:twd/init` in DEV; there is no index.html)
- **Public folder**: public/
- **Type-check command**: npm run typecheck
- **Test lint**: npm run lint:twd
- **Closing run**: full suite

`/testing` is not a base path: it is an empty route (`app/routes/testing-page.tsx`)
that tests mount components into. twd-cli opens it because it is the `url` in
`twd.config.json`.

### Runner Commands

twd-cli drives its own headless browser and starts the app with `npm run dev:ci -- --strictPort` (`webServer` in `twd.config.json`). A dev server that is already up is used and left running. json-server is not needed: every request is mocked.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should display the todo list"
npx twd-cli run --test "should create" --test "should delete"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should display the todo list"

# Lint TWD tests, applying the safe fixes (no dev server needed)
npx twd-lint --fix
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import { renderRoutes, setupReactRoot } from "./utils";
```

Tests live in `app/twd-tests/*.twd.test.tsx`, with JSON mocks in `app/twd-tests/mocks/`.

## Rendering Pattern

Tests do not `twd.visit()` real routes: their loaders run on the server, where
TWD cannot mock a request. `renderRoutes(routes, url)` (`app/twd-tests/utils.tsx`)
mounts the route components with `createRoutesStub`, inside the app layout. The
stub passes `loaderData`, `params` and `matches` as props, so no wrapper is needed.

```typescript
await twd.mockRequest("getTodos", {
  method: "GET",
  url: "http://localhost:3001/api/todos",
  response: todoListMock,
  status: 200,
});
renderRoutes(
  [{ path: "/todos", Component: TodoListPage, ErrorBoundary, loader: loadTodos, action: todosAction }],
  "/todos"
);
```

- Import loaders and actions from `app/loaders/`, never from `app/routes/`: React
  Router removes `loader`, `action` and `middleware` from route modules in the browser.
- For a page with no API, a stub loader that returns an object is enough.
- Keep the catch-all route (`app/routes/not-found.tsx`): `twd.visit("/testing")`
  leaves the page through a URL that does not exist, and without that route the
  root error boundary replaces `<html>` and the sidebar covers the page.
- The stub router keeps its URL in memory, so the browser URL stays on `/testing`.

## Standard beforeEach

```typescript
beforeEach(async () => {
  await setupReactRoot();
});
```

It clears the mocks, unmounts the previous test and creates a new React root. The
router is new in every test, so there is no cached loader data to reset.

Loaders run again after an action. Mock the `GET` with the new data before the
click that submits.

## API Service Types

Service/API types are located in: `app/api/`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.

## Contract Validation

`twd.config.json` validates mocks under `http://localhost:3001/api` against `contracts/todos-3.0.json` in strict `error` mode: a mock response that does not match the spec fails the run.

## CSS / Component Library

- **Library**: shadcn/ui (Radix UI + Tailwind)
- **Docs**: https://ui.shadcn.com/docs

When writing tests, refer to library docs for correct ARIA roles and component structure.

## Portals and Dialogs

Use `screenDomGlobal` instead of `screenDom` for elements rendered in portals (modals, dropdowns, tooltips):

```typescript
import { screenDomGlobal } from "twd-js";
const modal = screenDomGlobal.getByRole("dialog");
```
