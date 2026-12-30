import "@pix-ui/react/styles.css";
import "./app.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";

// PIX reads its theme from data-theme. Follow the system setting.
const dark = window.matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () => { document.documentElement.dataset.theme = dark.matches ? "dark" : "light"; };
applyTheme();
dark.addEventListener("change", applyTheme);

createRoot(document.getElementById("root")!).render(<App />);
