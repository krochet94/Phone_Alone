import React from "react";
// Bootstrap first so the app theme in App.css overrides it.
import "bootstrap/dist/css/bootstrap.css";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/instrument-sans";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./App.css";
import { Provider } from "react-redux";
import "./lib/api";
import store from "./store";
import { Toaster } from "sonner";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <App />
    <Toaster richColors position="bottom-center" />
  </Provider>
);
