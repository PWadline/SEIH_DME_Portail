import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { bootstrapAuthFromUrl } from "./auth/bootstrapAuth";

try {
  bootstrapAuthFromUrl();
} catch (e) {
  console.warn("bootstrapAuthFromUrl failed:", e);
}

(function ensurePrintRoot() {
  let el = document.getElementById("print-root");

  if (!el) {
    el = document.createElement("div");
    el.id = "print-root";
    el.style.display = "none";

    document.body.appendChild(el);
  }
})();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
);