import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { AppProviders } from "./app/providers/AppProviders";
import { APP_CONFIG } from "./config/app.config";
import "./styles/globals.css";

async function enableMocking() {
  if (!APP_CONFIG.enableMockApi) {
    return;
  }

  const { worker } = await import("./mocks/browser");
  return worker.start({
    serviceWorker: {
      url: "/mockServiceWorker.js",
    },
  });
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </React.StrictMode>
  );
});
