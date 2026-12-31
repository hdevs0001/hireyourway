import { createRoot } from "react-dom/client";
import App from "./App";

const CONTAINER_ID = "hireyourway-widget";

// Only available while the script is first running, so read it right away.
const script = document.currentScript as HTMLScriptElement | null;

/**
 * The first matching container that has no widget yet, so that two snippets on
 * one page each get their own. Creates one after the script if there is none.
 */
function findHost(current: HTMLScriptElement): HTMLElement {
  const free = Array.from(
    document.querySelectorAll<HTMLElement>(`[id="${CONTAINER_ID}"]`),
  ).find((element) => !element.shadowRoot);
  if (free) return free;

  const host = document.createElement("div");
  host.id = CONTAINER_ID;
  if (current.parentElement && current.parentElement !== document.head) {
    current.after(host);
  } else {
    document.body.appendChild(host);
  }
  return host;
}

function mount(current: HTMLScriptElement, widgetId: string) {
  // The application is wherever this script was served from.
  const appOrigin = new URL(current.src).origin;
  const root = document.createElement("div");
  findHost(current).attachShadow({ mode: "open" }).appendChild(root);
  createRoot(root).render(<App widgetId={widgetId} appOrigin={appOrigin} />);
}

const widgetId = script?.dataset.widgetId;

if (!script || !widgetId) {
  console.error("HireYourWay: the script tag needs a data-widget-id attribute.");
} else if (document.readyState === "loading") {
  // The script may sit above its container, or in <head>.
  document.addEventListener("DOMContentLoaded", () => mount(script, widgetId), {
    once: true,
  });
} else {
  mount(script, widgetId);
}
