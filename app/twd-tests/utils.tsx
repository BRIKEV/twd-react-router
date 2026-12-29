import type { ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { createRoutesStub } from "react-router";
import { twd, screenDomGlobal } from "twd-js";
import AppLayout from "~/routes/app-layout";

let root: ReturnType<typeof createRoot> | undefined;

/** Clears the mocks and gives the test a new React root in the empty /testing page. */
export async function setupReactRoot() {
  twd.clearRequestMockRules();
  root?.unmount();

  await twd.visit("/testing");

  const container = await screenDomGlobal.findByTestId("testing-page");
  root = createRoot(container);
  return root;
}

type StubRoutes = Parameters<typeof createRoutesStub>[0];

/** Renders the routes at a URL, inside the app layout. The router is new on every call. */
export function renderRoutes(routes: StubRoutes, url: string) {
  const Stub = createRoutesStub([
    { Component: AppLayout, HydrateFallback: () => null, children: routes },
  ]);
  const props: ComponentProps<typeof Stub> = { initialEntries: [url] };
  root!.render(<Stub {...props} />);
}
