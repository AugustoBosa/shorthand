import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { aplicarAparencia } from "./prefs.js";
import "./index.css";

aplicarAparencia();
createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
