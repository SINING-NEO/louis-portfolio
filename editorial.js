const IMAGES = [
  "images/w01.jpg", "images/w02.jpg", "images/w03.jpg", "images/w04.jpg",
  "images/w05.jpg", "images/w06.jpg", "images/w07.jpg", "images/w08.jpg",
  "images/w09.jpg", "images/w10.jpg", "images/w11.jpg", "images/w12.jpg",
  "images/w13.jpg", "images/w14.jpg", "images/w15.jpg"
];

const $ = (sel) => document.querySelector(sel);
const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const shortYear = (year) => year ? `'${String(year).slice(-2)}` : "";

function projectHref(project, user) {
  if (project.page) return { href: project.page, external: false };
  if (project.link_label === "View case study" && project.link) return { href: project.link, external: false };
  if (project.link) return { href: project.link, external: /^https?:/i.test(project.link) };
  if (project.repo) return { href: `https://github.com/${user}/${project.repo}`, external: true };
  return { href: `https://github.com/${user}`, external: true };
}

let projects = [];
let active = "";

function renderGrid() {
  const shown = active
    ? projects.filter((p) => (p.categories || []).includes(active) || (p.tags || []).includes(active))
    : projects;
  const count = $("#workCount");
  if (count) {
    count.textContent = shown.length === projects.length
      ? `${projects.length} projects`
      : `${shown.length} of ${projects.length}`;
  }
  const grid = $("#grid");
  grid.innerHTML = shown.length
    ? shown.map((p) => {
        const link = projectHref(p, p._user);
        const external = link.external ? ' target="_blank" rel="noopener"' : "";
        return `<article class="card" id="project-${esc(p.slug || "")}">
          <a href="${esc(link.href)}"${external}>
            <span class="card__meta"><span class="card__title">${esc(p.title)}</span><span class="card__year">${esc(shortYear(p.year))}</span></span>
            <span class="card__frame"><img src="${esc(p._image)}" alt="${esc(p.title)}" /></span>
          </a>
        </article>`;
      }).join("")
    : `<p class="empty">No projects in this category yet.</p>`;
}

function renderFilters(categories) {
  const tags = ["All", ...(categories || [])];
  const box = $("#filters");
  box.innerHTML = tags.map((tag, i) =>
    `<button type="button" data-tag="${esc(i ? tag : "")}" class="${i ? "" : "is-on"}" aria-pressed="${i ? "false" : "true"}">${esc(tag)}</button>`
  ).join("");
  box.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    active = button.dataset.tag || "";
    box.querySelectorAll("button").forEach((item) => {
      const on = item === button;
      item.classList.toggle("is-on", on);
      item.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderGrid();
  });
}

function setupNav() {
  const nav = $("#nav");
  const hero = $(".hero");
  const links = [...nav.querySelectorAll("a")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href")));
  const onScroll = () => {
    nav.classList.toggle("is-top", window.scrollY > hero.offsetHeight - 70);
    const mark = window.scrollY + window.innerHeight * 0.35;
    let current = 0;
    sections.forEach((section, index) => { if (section && section.offsetTop <= mark) current = index; });
    links.forEach((link, index) => link.classList.toggle("is-on", index === current));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

async function init() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  setupNav();

  let config = { profile: { github_user: "Yan-Myoe-Naing" }, settings: {}, projects: [] };
  try {
    const response = await fetch("projects.json", { cache: "no-cache" });
    if (response.ok) config = await response.json();
  } catch (err) {
    console.warn("Could not load projects.json", err);
  }

  const user = config.profile?.github_user || "Yan-Myoe-Naing";
  projects = (config.projects || []).map((project, index) => ({
    ...project,
    _user: user,
    _image: IMAGES[index % IMAGES.length]
  }));
  const categories = (config.settings?.filter_categories || []).filter((category) =>
    projects.some((project) => (project.categories || []).includes(category))
  );
  renderFilters(categories);
  renderGrid();
}

init();
