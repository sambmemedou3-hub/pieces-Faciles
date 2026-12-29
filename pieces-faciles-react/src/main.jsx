import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles/tokens.css";
import "./styles/accueil.css";
import "./styles/pages.css";
import "./styles/compte.css";
import "./styles/vendeur.css";
import "./styles/parcours.css";
import "./styles/dimbali.css";
import "./styles/articles.css";
import "./wolof/traduction.js";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
