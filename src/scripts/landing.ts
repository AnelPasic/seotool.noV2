import { bindLeadForm } from "../../lead-intake/src/browser.mjs";

const root = document.documentElement;
const en = root.lang === "en";
const theme = document.querySelector<HTMLButtonElement>("#theme")!;
theme.ariaPressed = String(root.classList.contains("light"));
theme.onclick = () => {
  const light = root.classList.toggle("light");
  theme.ariaPressed = String(light);
  try {
    localStorage.setItem("seo-theme", light ? "light" : "dark");
  } catch {}
};

// Keep the click animation visible across full-document navigation.
let pendingNavigation: number | undefined;
document.querySelectorAll<HTMLAnchorElement>("nav a").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    event.preventDefault();
    clearTimeout(pendingNavigation);
    link.classList.add("is-playing");
    pendingNavigation = window.setTimeout(
      () => location.assign(link.href),
      280,
    );
  });
  link.addEventListener("animationend", (event) => {
    if (event.animationName === "menu-flash")
      link.classList.remove("is-playing");
  });
});
const menu = document.querySelector<HTMLButtonElement>("#menu")!;
const nav = document.querySelector("nav")!;
function toggleMenu(open: boolean) {
  menu.ariaExpanded = String(open);
  nav.classList.toggle("open", open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!event.defaultPrevented && !menu.contains(event.target as Node))
    toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

if (document.querySelector("#chart")) {
  const history = [
    1080, 1092, 1090, 1112, 1120, 1114, 1133, 1160, 1152, 1143, 1154, 1161,
    1190, 1183, 1170, 1178, 1199, 1212, 1216, 1205, 1211, 1235, 1242, 1255,
    1249, 1256, 1265, 1261, 1273, 1284,
  ];
  const cursor = document.querySelector<HTMLInputElement>("#cursor")!;
  const tip = document.querySelector("output")!;
  const periods = document.querySelectorAll<HTMLButtonElement>("[data-period]");
  const day = (n: number) => (en ? "Nov " + n : n + ". nov.");
  function inspect() {
    const i = Number(cursor.value);
    const date = 30 - Number(cursor.max) + i;
    tip.textContent = day(date) + " · " + history[date - 1];
    cursor.ariaValueText = tip.textContent;
    tip.style.left =
      Math.max(16, Math.min(84, (i / Number(cursor.max)) * 100)) + "%";
    tip.hidden = false;
  }
  function draw(days: number) {
    document
      .querySelectorAll<HTMLElement>("[data-total]")
      .forEach((metric, index) => {
        metric.textContent =
          days === 7 ? ["12", "6", "1"][index] : metric.dataset.total!;
      });
    const values = history.slice(-days);
    const points = values.map((value, i) => [
      (440 * i) / (days - 1),
      155 - (135 * (value - values[0])) / (1284 - values[0]),
    ]);
    const line = "M" + points.join(" L");
    document.querySelector("#line")!.setAttribute("d", line);
    document.querySelector("#area")!.setAttribute("d", line + " L440 180 H0 Z");
    const delta = (1284 / values[0] - 1) * 100;
    document.querySelector("#delta")!.textContent =
      "+" + delta.toLocaleString(root.lang, { maximumFractionDigits: 1 }) + "%";
    cursor.max = String(days - 1);
    cursor.value = cursor.max;
    tip.hidden = true;
    cursor.ariaValueText = day(30) + " · 1284";
    const dates = document.querySelector(".dates")!;
    dates.replaceChildren();
    for (const fraction of [0, 0.33, 0.67, 1]) {
      const label = document.createElement("span");
      label.textContent = day(31 - days + Math.round((days - 1) * fraction));
      dates.append(label);
    }
    periods.forEach(
      (b) => (b.ariaPressed = String(Number(b.dataset.period) === days)),
    );
  }
  periods.forEach((b) => (b.onclick = () => draw(Number(b.dataset.period))));
  cursor.oninput = cursor.onfocus = inspect;
  cursor.onpointermove = (e) => {
    if (e.pointerType !== "mouse") return;
    cursor.value = String(
      Math.round((e.offsetX / cursor.clientWidth) * Number(cursor.max)),
    );
    inspect();
  };
  cursor.onpointerleave = cursor.onblur = () => {
    tip.hidden = true;
  };
  draw(30);
}

const form = document.querySelector<HTMLFormElement>("#contact form");
if (form?.dataset.enabled === "true") {
  bindLeadForm(form, { formId: "contact" });
  form.querySelector("button")!.disabled = false;
} else if (form) {
  form.onsubmit = (e) => e.preventDefault();
}
const hero = document.querySelector<HTMLElement>(".hero-field");
if (
  hero &&
  matchMedia("(any-pointer:fine) and (prefers-reduced-motion:no-preference)")
    .matches
) {
  let targetX = 0,
    targetY = 0,
    x = 0,
    y = 0,
    frame = 0;
  function follow() {
    x += (targetX - x) * 0.22;
    y += (targetY - y) * 0.22;
    hero!.style.setProperty("--dot-x", x + "px");
    hero!.style.setProperty("--dot-y", y + "px");
    frame =
      Math.hypot(targetX - x, targetY - y) > 0.25
        ? requestAnimationFrame(follow)
        : 0;
  }
  hero.onpointermove = (event) => {
    if (event.pointerType === "touch") return;
    const bounds = hero.getBoundingClientRect();
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.top + 80;
    if (!hero.classList.contains("tracking")) {
      x = targetX;
      y = targetY;
      hero.classList.add("tracking");
    }
    if (!frame) frame = requestAnimationFrame(follow);
  };
  hero.onpointerleave = () => hero.classList.remove("tracking");
}
if (form) {
  const credits = new URLSearchParams(location.search).get("credits");
  const message = form.querySelector("textarea")!;
  if (
    credits &&
    ["100", "1000", "3500", "12000"].includes(credits) &&
    !message.value
  ) {
    const amount = Number(credits).toLocaleString(en ? "en-GB" : "nb-NO");
    message.value = en
      ? "I'd like to know more about the " + amount + " credit package."
      : "Jeg vil gjerne vite mer om pakken med " + amount + " credits.";
  }
}
