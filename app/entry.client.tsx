import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>
  );
});

// There is no index.html for the twd() plugin to add its script to, so TWD
// starts here. React Router loads this file once React Refresh is ready, which
// the components imported by the tests need.
if (import.meta.env.DEV) {
  import("virtual:twd/init");
}
