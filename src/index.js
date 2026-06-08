import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css"; // Must be here
import Portfolio from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Portfolio />
  </React.StrictMode>
);
