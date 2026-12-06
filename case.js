import { initMotion } from "./motion.js";
initMotion();
const calendar = [
  [
    [
      "Mon \u2014 YouTube Shorts",
      "Dad and son celebrate fixing one bolt like they rebuilt an engine.  Value: Entertainment.",
      "\u201cDad called it a big job. It was one bolt.\u201d Share with your DIY partner.",
    ],
    [
      "Wed \u2014 Instagram",
      "Five-slide carousel showing the garage celebration and dad-son punchline.  Value: Entertainment.",
      "\u201cHe fixed ONE bolt. The ceremony lasted longer.\u201d Send it to someone who celebrates tiny wins.",
    ],
    [
      "Fri \u2014 TikTok",
      "A quick reaction clip when the son reveals Mom bought the four-pack.  Value: Entertainment.",
      "\u201cThe plot twist was in the grocery cart.\u201d Comment your dad\u2019s most dramatic moment.",
    ],
  ],
  [
    [
      "Mon \u2014 Instagram Reels",
      "A dad gives a dramatic victory speech after his teen flips one burger.  Value: Entertainment.",
      "\u201cOne flip. Standing ovation.\u201d Tag your family grill legend.",
    ],
    [
      "Wed \u2014 Instagram",
      "A four-slide checklist of small weekend projects worth celebrating.  Value: Education / inspiration.",
      "\u201cSave these micro-projects for the weekend.\u201d Save it for a family afternoon.",
    ],
    [
      "Fri \u2014 YouTube Shorts",
      "Funny outtakes from filming the overly serious grill speech.  Value: Entertainment.",
      "\u201cThe speech did not make the final cut.\u201d Comment which line Dad should keep.",
    ],
  ],
  [
    [
      "Mon \u2014 Instagram Stories",
      "Followers vote on whether the next episode should feature the garage, grill, or camping.  Value: Participation.",
      "\u201cYou direct the next unnecessary celebration.\u201d Vote in the poll.",
    ],
    [
      "Wed \u2014 TikTok",
      "An adult creator recreates Dad\u2019s over-the-top One Bolt Club celebration for a tiny personal win, inviting others to try the same joke.  Value: Entertainment / participation.",
      "\u201cEvery tiny win deserves a ridiculously serious break.\u201d Comment your smallest big win.",
    ],
    [
      "Fri \u2014 Instagram",
      "A four-slide post with three easy weekend projects for adults, family, or friends.  Value: Education / inspiration.",
      "\u201cA 15-minute project. A 45-minute celebration.\u201d Save for the weekend.",
    ],
  ],
  [
    [
      "Mon \u2014 YouTube Shorts",
      "The dad celebrates a tiny win in the setting chosen by the Week 3 poll.  Value: Entertainment / participation.",
      "\u201cYou voted. Dad took it way too seriously.\u201d Share your favorite moment.",
    ],
    [
      "Wed \u2014 Instagram",
      "Behind-the-scenes carousel showing the simple props and filming setup.  Value: Education / inspiration.",
      "\u201cThe budget was small. The celebration was not.\u201d Save the filming ideas.",
    ],
    [
      "Fri \u2014 Instagram",
      "An image introducing the proposed Dead Serious Cherry Lime mini four-pack.  Value: Participation.",
      "\u201cConcept only: a small can for a very big family moment.\u201d Adults: where would you bring it?",
    ],
  ],
];
const stages = [
  [
    "Problem unaware",
    "Drinks packaged water without much thought about the brand or packaging.",
    "What bottled water should I buy? Does packaging matter? What happens to plastic bottles?",
    "bottled water • water brands • plastic water bottles • water bottle waste",
  ],
  [
    "Problem aware",
    "Becomes aware of plastic waste and starts looking for alternatives.",
    "What alternatives exist? Is there more sustainable packaging? Are aluminum cans better?",
    "plastic bottle alternatives • sustainable water packaging • aluminum vs plastic",
  ],
  [
    "Solution aware",
    "Considers aluminum-packaged water and looks for options.",
    "What water is packaged in aluminum cans? What are the best canned water brands? Where can I buy canned water?",
    "canned water • water in cans • canned water brands • aluminum packaged water",
  ],
  [
    "Product aware",
    "Discovers Liquid Death and evaluates it against other choices.",
    "Is Liquid Death worth it? What makes it different? Is it more sustainable?",
    "Liquid Death reviews • Liquid Death canned water • sustainability • alternatives",
  ],
  [
    "Decision",
    "Chooses Liquid Death and is ready to purchase.",
    "Where can I buy it? How much does it cost? Where is it sold near me?",
    "buy Liquid Death • Liquid Death near me • price • for sale",
  ],
  [
    "Retention",
    "Continues buying and stays engaged with the brand and future products.",
    "Are there new products or flavors? Where can I get merchandise?",
    "Liquid Death new products • new flavors • merch • limited editions",
  ],
];
function tabs(el, labels, render) {
  const buttons = labels.map((label, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.dataset.step = String(i + 1).padStart(2, "0");
    b.addEventListener("click", () => select(i));
    el.append(b);
    return b;
  });
  function select(i) {
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    render(i);
  }
  select(0);
}
tabs(
  document.querySelector("#journey-tabs"),
  stages.map((s) => s[0]),
  (i) => {
    const e = document.querySelector("#journey-detail");
    e.replaceChildren();
    ["Mindset", "Questions", "Search phrases"].forEach((h, j) => {
      const a = document.createElement("article");
      a.className = "case-card reveal";
      const t = document.createElement("h3");
      t.textContent = h;
      const p = document.createElement("p");
      p.textContent = stages[i][j + 1];
      a.append(t, p);
      e.append(a);
    });
  },
);
tabs(
  document.querySelector("#week-tabs"),
  [
    "Week 1 / Introduce",
    "Week 2 / Expand",
    "Week 3 / Participate",
    "Week 4 / Reinforce",
  ],
  (i) => {
    const t = document.createElement("table");
    const head = t.createTHead().insertRow();
    ["Day / platform", "Post idea", "Caption / CTA"].forEach((v) => {
      const th = document.createElement("th");
      th.textContent = v;
      head.append(th);
    });
    const body = t.createTBody();
    calendar[i].forEach((row) => {
      const tr = body.insertRow();
      row.forEach((v) => {
        tr.insertCell().textContent = v;
      });
    });
    document.querySelector("#calendar-content").replaceChildren(t);
  },
);
const dialog = document.querySelector("#lightbox"),
  large = document.querySelector("#lightbox-image");
let previous,
  activePages = [],
  currentPage = 0;
function displayPage() {
  const item = activePages[currentPage];
  large.src = item.src;
  large.alt = item.alt;
  document.querySelector("#reader-title").textContent = item.title;
  document.querySelector("#reader-count").textContent =
    `${currentPage + 1} / ${activePages.length}`;
  document.querySelector("#reader-prev").disabled = currentPage === 0;
  document.querySelector("#reader-next").disabled =
    currentPage === activePages.length - 1;
}
function gallery(id, prefix, n, label) {
  const el = document.querySelector(id);
  const pages = Array.from({ length: n }, (_, i) => ({
    src: `assets/${prefix}-${i + 1}.webp`,
    alt: `${label} ${i + 1}`,
    title:
      prefix === "blog"
        ? "The Dead Serious Break / Original blog"
        : "One Bolt Club / Original carousel",
  }));
  pages.forEach((item, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Read ${label.toLowerCase()} ${i + 1}`);
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.loading = "lazy";
    img.width = 880;
    img.height = prefix === "blog" ? 1245 : 1100;
    b.append(img);
    b.addEventListener("click", () => {
      previous = b;
      dialog.classList.remove("zoomed");
      document
        .querySelector("#reader-zoom")
        .setAttribute("aria-pressed", "false");
      document.querySelector("#reader-zoom").textContent = "Zoom in";
      activePages = pages;
      currentPage = i;
      displayPage();
      dialog.showModal();
    });
    el.append(b);
  });
}
gallery("#carousel-gallery", "carousel", 5, "Carousel frame");
gallery("#blog-gallery", "blog", 4, "Blog page");
document.querySelector("#reader-zoom").addEventListener("click", (e) => {
  const zoomed = dialog.classList.toggle("zoomed");
  e.currentTarget.setAttribute("aria-pressed", String(zoomed));
  e.currentTarget.textContent = zoomed ? "Fit page" : "Zoom in";
});
document
  .querySelector("#close-lightbox")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () =>
  previous?.focus({ preventScroll: true }),
);
function nextPage(direction) {
  currentPage = Math.max(
    0,
    Math.min(activePages.length - 1, currentPage + direction),
  );
  displayPage();
}
document
  .querySelector("#reader-prev")
  .addEventListener("click", () => nextPage(-1));
document
  .querySelector("#reader-next")
  .addEventListener("click", () => nextPage(1));
dialog.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    e.preventDefault();
    nextPage(1);
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    nextPage(-1);
  }
});
const carousel = document.querySelector("#carousel-gallery");
for (const [id, direction] of [
  ["#carousel-prev", -1],
  ["#carousel-next", 1],
])
  document.querySelector(id).addEventListener("click", () =>
    carousel.scrollBy({
      left: direction * (carousel.querySelector("button").offsetWidth + 18),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    }),
  );
function carouselState() {
  document.querySelector("#carousel-prev").disabled = carousel.scrollLeft < 5;
  document.querySelector("#carousel-next").disabled =
    carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 5;
}
carousel.addEventListener("scroll", carouselState, { passive: true });
window.addEventListener("resize", carouselState);
carouselState();
const index = document.querySelector(".toc details");
index.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    index.open = false;
  }),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && index.open) {
    index.open = false;
    index.querySelector("summary").focus();
  }
});
const links = [...document.querySelectorAll(".toc>a")];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting)
        links.forEach((a) => {
          if (a.hash === `#${entry.target.id}`)
            a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
    }
  },
  { rootMargin: "-10% 0px -65% 0px" },
);
document
  .querySelectorAll(".case-section")
  .forEach((s) => sectionObserver.observe(s));
let ticking = false;
window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        document.querySelector(".reading-progress").style.width =
          `${max > 0 ? (scrollY / max) * 100 : 0}%`;
        ticking = false;
      });
    }
  },
  { passive: true },
);

// Return to the discipline from which the visitor entered the case study.
let returnDestination =
  location.hash === "#creative"
    ? "mars"
    : location.hash === "#search"
      ? "saturn"
      : null;
try {
  returnDestination ||= sessionStorage.getItem("portfolio-destination");
} catch {}
if (!["earth", "mars", "saturn"].includes(returnDestination))
  returnDestination = "earth";
document
  .querySelectorAll('a[href="index.html?destination=earth#universe"]')
  .forEach(
    (a) => (a.href = `index.html?destination=${returnDestination}#universe`),
  );
