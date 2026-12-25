import { RuntimeErrorBoundary } from "./common/RuntimeErrorBoundary";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import reportWebVitals from "./reportWebVitals";
import "./utils/i18n";

// No route or navigation changes in production, and no API calls in the local theme gallery.
const RootContent = import.meta.env.DEV && window.location.pathname === "/__dev/ui-themes"
  ? React.lazy(() => import("./pages/UIThemePreview"))
  : App;
const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <RuntimeErrorBoundary><BrowserRouter>
      <React.Suspense fallback={<p role="status">Loading preview…</p>}><RootContent /></React.Suspense>
    </BrowserRouter></RuntimeErrorBoundary>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
