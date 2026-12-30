import "@pix-ui/react/styles.css";
import "./app.css";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { server, type Backend } from "./desk.ts";

// PIX reads its theme from data-theme. Follow the system setting.
const dark = window.matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () => { document.documentElement.dataset.theme = dark.matches ? "dark" : "light"; };
applyTheme();
dark.addEventListener("change", applyTheme);

const show = (backend: Backend) => createRoot(document.getElementById("root")!).render(<App backend={backend} />);
if (import.meta.env.MODE === "demo") void import("./demo.ts").then(({ demo }) => show(demo()));
else show(server);
