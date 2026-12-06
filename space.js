import { gsap } from "gsap";
import { initMotion } from "./motion.js";
import { destinations } from "./universe-data.js";
initMotion();
const host = document.querySelector("#universe-scene");
const hero = document.querySelector(".hero");
const status = document.querySelector("#scene-status");
const preview = document.querySelector("#destination-preview");
const toggle = document.querySelector("#motion-toggle");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let paused = preference.matches,
  selected = null,
  previousTrigger = null,
  universe = null;
function updateMotion() {
  toggle.setAttribute("aria-pressed", String(paused));
  toggle.textContent = paused ? "Resume motion" : "Pause motion";
  universe?.setPaused(paused);
}
updateMotion();
toggle.addEventListener("click", () => {
  paused = !paused;
  updateMotion();
});
preference.addEventListener("change", (e) => {
  paused = e.matches;
  updateMotion();
});
function select(key, trigger) {
  const d = destinations[key];
  if (!d) return;
  selected = key;
  previousTrigger =
    trigger || document.querySelector(`[data-destination="${key}"]`);
  hero.classList.add("destination-open");
  preview.hidden = false;
  document.querySelector("#preview-kicker").textContent =
    `${d.name.toUpperCase()} / ${d.title.toUpperCase()}`;
  document.querySelector("#preview-title").textContent = d.title;
  document.querySelector("#preview-description").textContent = d.description;
  document.querySelector("#preview-link").href = d.href;
  document.querySelector("#preview-image").src = d.image;
  document.querySelector("#preview-type").textContent = d.type;
  document.querySelector("#preview-project-title").textContent = d.project;
  document.querySelectorAll("[data-destination]").forEach((a) => {
    if (a.dataset.destination === key)
      a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  universe?.move(key);
  gsap.fromTo(
    preview,
    { opacity: 0, y: paused ? 0 : 12 },
    { opacity: 1, y: 0, duration: paused ? 0 : 0.55, overwrite: true },
  );
  status.textContent = `${d.name} — ${d.title}. Return to the universe or open the project.`;
  document.querySelector("#return-universe").focus({ preventScroll: true });
}
function reset({ focus = true } = {}) {
  selected = null;
  hero.classList.remove("destination-open");
  preview.hidden = true;
  universe?.move(null);
  document
    .querySelectorAll("[data-destination]")
    .forEach((a) => a.removeAttribute("aria-current"));
  status.textContent =
    "Select a planet to travel. Or go directly to selected work.";
  if (focus) {
    // The spatial marker moves out of view during return travel; its persistent
    // discipline link is the stable keyboard destination.
    const focusTarget = previousTrigger?.dataset.planet
      ? document.querySelector(
          `[data-destination="${previousTrigger.dataset.planet}"]`,
        )
      : previousTrigger;
    focusTarget?.focus({ preventScroll: true });
  }
}
function hover(key) {
  document
    .querySelectorAll("[data-planet]")
    .forEach((el) =>
      el.classList.toggle("is-hovered", el.dataset.planet === key),
    );
}
for (const link of document.querySelectorAll(
  "[data-destination],[data-planet]",
)) {
  const key = link.dataset.destination || link.dataset.planet;
  link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    select(key, link);
  });
  link.addEventListener("pointerenter", () => hover(key));
  link.addEventListener("pointerleave", () => hover(null));
  link.addEventListener("focus", () => hover(key));
  link.addEventListener("blur", () => hover(null));
}
document
  .querySelector("#return-universe")
  .addEventListener("click", () => reset());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && selected) reset();
});
document.querySelector("#preview-link").addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (selected !== "moon") universe?.enter();
  if (selected === "moon") reset({ focus: false });
  else
    try {
      sessionStorage.setItem("portfolio-destination", selected);
    } catch {}
});
// Keep source HTML useful if WebGL or the lazy-loaded scene is unavailable.
try {
  const { createUniverse } = await import("./universe-scene.js");
  universe = await createUniverse(host, {
    paused,
    onPick: (key) => select(key),
    onHover: hover,
  });
  if (selected) universe.move(selected, { instant: true });
  const requested = new URLSearchParams(location.search).get("destination");
  if (requested && destinations[requested]) select(requested);
} catch (error) {
  host.classList.add("scene-fallback");
  host.dataset.ready = "fallback";
  status.textContent = "Still view. All destinations are available below.";
  toggle.hidden = true;
}
