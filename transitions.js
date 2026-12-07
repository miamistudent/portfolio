// Native navigation remains the fallback. Delay only unmodified, same-origin page links.
export function initTransitions() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let leaving = false;
  const cover = document.createElement("div");
  cover.className = "page-transition";
  cover.setAttribute("aria-hidden", "true");
  document.body.append(cover);
  window.addEventListener("pageshow", () => {
    leaving = false;
    document.documentElement.classList.remove("page-leaving");
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (
      !a ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      a.hasAttribute("download") ||
      a.target === "_blank"
    )
      return;
    const url = new URL(a.href, location.href);
    if (
      url.origin !== location.origin ||
      url.pathname === location.pathname ||
      !url.pathname.endsWith(".html") ||
      a.matches("[data-destination],[data-planet]")
    )
      return;
    if (url.pathname.endsWith("liquid-death.html")) {
      const destination =
        url.hash === "#creative"
          ? "mars"
          : url.hash === "#search"
            ? "saturn"
            : "earth";
      try {
        sessionStorage.setItem("portfolio-destination", destination);
      } catch {}
    }
    if (url.pathname.endsWith("prototype-3.html")) {
      try {
        sessionStorage.setItem("portfolio-destination", "forge");
      } catch {}
    }
    if (reduce.matches) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    const isCase = /(?:liquid-death|prototype-3)\.html$/.test(url.pathname);
    cover.style.background = isCase ? "#111210" : "#05080d";
    document.documentElement.classList.add("page-leaving");
    setTimeout(
      () => location.assign(url.href),
      a.id === "preview-link" ? 450 : 280,
    );
  });
}
