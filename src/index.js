import React from "react";
import ReactDOM from "react-dom/client";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import { initWidget } from "./lib/widget";
import { ToastContainer } from "react-toastify";
import { SecurityContext } from "./services/api/droppableService";
import API from "./pages/API/API";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/variables.css";

// Dynamically set Webpack's public path if `widget` is available
if (window.widget && window.widget.uwaUrl) {
  const path = window.widget.uwaUrl.substring(
    0,
    window.widget.uwaUrl.lastIndexOf("/") + 1
  );
  if (path) {
    __webpack_public_path__ = path;
  } else {
    console.error("Invalid uwaUrl format:", window.widget.uwaUrl);
  }
} else {
  console.error("uwaUrl is missing. Using default './' as public path.");
  __webpack_public_path__ = "./";
}

let root; // Declare a global variable for the React root

function start(widget) {
  console.log("[Widget] Starting React root mounting...");
  let rootElement =
    window.widget?.body?.querySelector("#root") ||
    document.getElementById("root");
  if (!rootElement) {
    console.warn("Root element not found. Creating dynamically...");
    if (window.widget && window.widget.body) {
      // Use widget's body if available
      rootElement = document.createElement("div");
      rootElement.id = "root";
      widget.body.appendChild(rootElement);
    } else {
      // Fallback to document body
      rootElement = document.createElement("div");
      rootElement.id = "root";
      document.body.appendChild(rootElement);
    }
  }

  if (root) {
    root.unmount(); // Unmount the existing React root
  }

  root = ReactDOM.createRoot(rootElement);

  root.render(
    <>
      <API />
      <ToastContainer />
    </>
  );

  console.log("[Widget] Widget has loaded successfully");
}

export async function initializeWidget() {
  console.log("[Widget] Initializing widget...");
  const response = await SecurityContext();
  console.log("[Widget] Security context fetched");
  const securitycontext = response.securitycontextpreference;
  const email = response.email;

  console.log("[Widget] Setting up widget callbacks...");
  initWidget(
    (widget) => {
      try {
        console.log("[Widget] Widget object received, setting up handlers");
        widget.setTitle("");
        widget.addPreference(securitycontext);
        widget.setValue("email", email);
        widget.addEvent("onLoad", () => {
          console.log("[Widget] onLoad event triggered");
          start(widget);
        });
        widget.addEvent("onRefresh", () => {
          console.log("[Widget] onRefresh event triggered");
          start(widget);
        });
      } catch (error) {
        console.error("[Widget] Failed while setting up widget handlers:", error);
      }
    },
    (error) => {
      console.error("Widget initialization failed:", error);
    }
  );
}

console.log("[Widget] Running in production mode");
initializeWidget();