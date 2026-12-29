import { twd, screenDom, userEvent } from "twd-js";
import { beforeEach, describe, it } from "twd-js/runner";
import Home from "~/routes/home";
import { renderRoutes, setupReactRoot } from "./utils";

describe("Home Page", () => {
  beforeEach(async () => {
    await setupReactRoot();
  });

  it("should show the title returned by the loader", async () => {
    renderRoutes(
      [{ path: "/", Component: Home, loader: () => ({ title: "Hello from a stub" }) }],
      "/"
    );

    const title = await screenDom.findByRole("heading", { level: 1 });
    twd.should(title, "have.text", "Hello from a stub");
  });

  it("should count the clicks", async () => {
    renderRoutes(
      [{ path: "/", Component: Home, loader: () => ({ title: "Welcome to TWD" }) }],
      "/"
    );

    const counter = await screenDom.findByRole("button", { name: "Count is 0" });
    await userEvent.click(counter);
    twd.should(counter, "have.text", "Count is 1");
    await userEvent.click(counter);
    twd.should(counter, "have.text", "Count is 2");
  });
});
