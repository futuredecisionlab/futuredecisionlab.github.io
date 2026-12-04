import { copy, topicIds } from "./copy.js";

const page = document.body.dataset.page;
const recordPage = document.querySelector("[data-record-page]")?.dataset.recordPage;
const languageKey = "fdl-language";
let language = "en";
let records = null;

try {
  if (localStorage.getItem(languageKey) === "zh") language = "zh";
} catch {
  // Language switching still works when browser storage is unavailable.
}

const t = key => copy[key][language === "zh" ? 1 : 0];
const localized = value => typeof value === "string" ? value : value?.[language] || value?.en || "";
const $ = id => document.getElementById(id);

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function httpsUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

function addLink(parent, label, url) {
  if (!url) return;
  const link = element("a", label, "text-link");
  link.href = url;
  parent.append(link);
}

function addTags(parent, areas = []) {
  if (!areas.length) return;
  const tags = element("ul", "", "tags");
  for (const id of areas) tags.append(element("li", t(id)));
  parent.append(tags);
}

function empty(key) {
  return element("p", t(key), "empty-state");
}

function displayList(target, entries, renderRow, emptyKey) {
  if (!entries.length) {
    target.replaceChildren(empty(emptyKey));
    return;
  }
  const list = element("ul", "", "record-list");
  list.append(...entries.map(renderRow));
  target.replaceChildren(list);
}

function memberRow(member) {
  const row = element("li");
  const card = element("article", "", "member-card");
  if (typeof member.photo === "string" && /^member-[\w.-]+\.(avif|jpe?g|png|webp)$/i.test(member.photo)) {
    const photo = element("img", "", "member-photo");
    photo.src = member.photo;
    photo.alt = "";
    photo.loading = "lazy";
    photo.addEventListener("error", () => photo.remove());
    card.append(photo);
  }
  const body = element("div");
  body.append(element("h2", localized(member.name)));
  if (member.role) body.append(element("p", localized(member.role), "record-meta"));
  if (member.bio) body.append(element("p", localized(member.bio)));
  addTags(body, member.areas);
  const links = element("div", "", "record-links");
  const scholar = httpsUrl(member.scholar);
  if (scholar) addLink(links, "Google Scholar", scholar);
  else addLink(links, t("scholarSearch"), httpsUrl(member.scholarSearch));
  addLink(links, "ORCID", httpsUrl(member.orcid));
  if (links.childElementCount) body.append(links);
  card.append(body);
  row.append(card);
  return row;
}

function projectRow(project) {
  const row = element("li");
  const card = element("article");
  card.append(element("h3", localized(project.title)));
  const grant = project.grant ? `${t("grant")} ${project.grant}` : "";
  const details = [project.period, localized(project.funder), grant].filter(Boolean);
  if (details.length) card.append(element("p", details.join(" · "), "record-meta"));
  if (project.summary) card.append(element("p", localized(project.summary)));
  addTags(card, project.areas);
  addLink(card, t("projectLink"), httpsUrl(project.url));
  row.append(card);
  return row;
}

function doiLink(value) {
  if (typeof value !== "string") return "";
  const doi = value.trim().replace(/^https:\/\/(?:dx\.)?doi\.org\//i, "");
  if (!/^10\.\d{4,9}\/\S+$/i.test(doi)) return "";
  return "https://doi.org/" + doi.split("/").map(part => encodeURIComponent(part)).join("/");
}

function publicationRow(paper) {
  const row = element("li");
  const article = element("article");
  article.append(element("h3", localized(paper.title)));
  if (paper.authors) article.append(element("p", localized(paper.authors)));
  article.append(element("p", [localized(paper.venue), paper.year].filter(Boolean).join(" · "), "record-meta"));
  if (paper.note) article.append(element("p", localized(paper.note), "record-meta"));
  const affiliation = localized(paper.priorInstitution || paper.affiliation);
  if (affiliation) {
    article.append(element("p", `${t("previousInstitution")} · ${affiliation}`, "record-meta"));
  }
  addTags(article, paper.areas);
  addLink(article, "DOI", doiLink(paper.doi));
  row.append(article);
  return row;
}

function options(select, values, label) {
  const selected = select.value;
  select.replaceChildren(new Option(t(label), ""), ...values.map(([value, name]) => new Option(name, value)));
  if (values.some(([value]) => String(value) === selected)) select.value = selected;
}

function renderPublications() {
  const filters = $("publication-filters");
  const year = $("filter-year").value;
  const area = $("filter-area").value;
  const matching = records.filter(paper => (!year || String(paper.year) === year) && (!area || paper.areas?.includes(area)));
  for (const attribution of ["lab", "external", "prior"]) {
    const emptyKey = records.some(paper => paper.attribution === attribution) ? "noMatches" : "papersEmpty";
    displayList($(`${attribution}-publications`), matching.filter(paper => paper.attribution === attribution), publicationRow, emptyKey);
  }
  const message = matching.length === 1 ? t("matchOne") : t("matchCount").replace("{count}", matching.length);
  $("publication-status").textContent = records.length ? message : "";
  filters.hidden = records.length === 0;
}

function renderData() {
  if (records === null) return;
  switch (recordPage) {
    case "people":
      displayList($("people-list"), records, memberRow, "peopleEmpty");
      break;
    case "projects":
      for (const attribution of ["lab", "prior"]) {
        displayList($(`${attribution}-projects`), records.filter(project => project.attribution === attribution), projectRow, "projectsEmpty");
      }
      break;
    case "settings": {
      const target = $("contact-email");
      const email = records.contactEmail;
      target.replaceChildren();
      if (typeof email === "string" && /^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email)) {
        const link = element("a", email, "text-link");
        link.href = "mailto:" + encodeURIComponent(email).replace("%40", "@");
        target.append(link);
      } else {
        target.append(element("p", t("generalPending")));
      }
      break;
    }
    case "publications": {
      const years = [...new Set(records.map(paper => paper.year))];
      const areas = new Set(records.flatMap(paper => paper.areas || []));
      options($("filter-year"), years.map(year => [year, year]), "allYears");
      options($("filter-area"), topicIds.filter(id => areas.has(id)).map(id => [id, t(id)]), "allAreas");
      renderPublications();
      break;
    }
  }
}

function validateRecords(data) {
  const bilingualTitle = recordPage === "people" ? "name" : "title";
  const hasEnglish = value => typeof value === "string" ? Boolean(value.trim()) : typeof value?.en === "string" && Boolean(value.en.trim());
  if (recordPage === "settings") {
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid lab settings");
    return data;
  }
  if (!Array.isArray(data) || data.some(item => !hasEnglish(item?.[bilingualTitle]) ||
    (item.areas !== undefined && (!Array.isArray(item.areas) || item.areas.some(id => !topicIds.includes(id)))))) {
    throw new Error("Invalid records");
  }
  if (recordPage === "publications") {
    if (data.some(paper => !Number.isInteger(paper.year) || paper.year < 1000 || paper.year > 9999 ||
      !["lab", "external", "prior"].includes(paper.attribution) || (paper.attribution === "prior" && !hasEnglish(paper.priorInstitution)))) {
      throw new Error("Invalid publication year or attribution");
    }
    return data.sort((a, b) => b.year - a.year);
  }
  if (recordPage === "projects" && data.some(project => !["lab", "prior"].includes(project.attribution))) {
    throw new Error("Invalid project attribution");
  }
  return data;
}

const dataTargets = {
  people: "people-list",
  publications: "publication-error",
  projects: "project-error",
  settings: "contact-email"
};
let loadFailed = false;

function renderLoadError() {
  const target = $(dataTargets[recordPage]);
  const message = empty("error");
  const retry = element("button", t("retry"), "text-link");
  retry.type = "button";
  retry.addEventListener("click", async () => {
    retry.disabled = true;
    await loadRecords();
    if (!loadFailed) {
      const destination = recordPage === "publications" ? $("publication-filters") : target;
      destination.tabIndex = -1;
      (destination.hidden ? document.querySelector("h1") : destination).focus();
    } else {
      target.querySelector("button").focus();
    }
  });
  const box = element("div");
  box.setAttribute("aria-live", "polite");
  box.append(message, retry);
  target.replaceChildren(box);
  if (recordPage === "publications") {
    $("lab-publications").replaceChildren();
    $("external-publications").replaceChildren();
    $("prior-publications").replaceChildren();
  }
  if (recordPage === "projects") {
    $("lab-projects").replaceChildren();
    $("prior-projects").replaceChildren();
  }
}

async function loadRecords() {
  try {
    const url = new URL(`./${recordPage}.json`, import.meta.url);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    records = validateRecords(await response.json());
    loadFailed = false;
    if (recordPage === "publications") $("publication-error").replaceChildren();
    if (recordPage === "projects") $("project-error").replaceChildren();
    renderData();
  } catch {
    records = null;
    loadFailed = true;
    renderLoadError();
  }
}

function updateLanguage() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.title = page === "home" ? t("lab") : `${t(page)} | ${t("lab")}`;
  document.querySelector('meta[name="description"]').content = t(page === "home" ? "heroDesc" : page + "Intro");
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = t(node.dataset.text);
  for (const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label", t(node.dataset.label));
  const hero = document.querySelector("[data-hero-title]");
  if (hero) hero.replaceChildren(language === "zh" ? "未来决策" : "Future", document.createElement("br"), language === "zh" ? "实验室" : "Decision Lab");
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  if (loadFailed) renderLoadError();
  renderData();
}

const siteBar = document.querySelector(".site-bar");
const menu = document.querySelector(".menu-toggle");
const navigation = $("main-nav");
const mobile = matchMedia("(max-width: 620px)");

function syncMenu() {
  menu.hidden = !mobile.matches;
  menu.setAttribute("aria-expanded", "false");
  navigation.classList.remove("is-open");
}

menu.addEventListener("click", () => {
  const open = navigation.classList.toggle("is-open");
  menu.setAttribute("aria-expanded", String(open));
});
siteBar.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    syncMenu();
    menu.focus();
  }
});
siteBar.dataset.enhanced = "";
mobile.addEventListener("change", syncMenu);
syncMenu();

for (const button of document.querySelectorAll("[data-lang]")) {
  button.addEventListener("click", () => {
    if (language === button.dataset.lang) return;
    language = button.dataset.lang;
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // Keep the current page usable without persistence.
    }
    updateLanguage();
  });
}
document.querySelector(".language").hidden = false;

if (recordPage === "publications") {
  const filters = $("publication-filters");
  filters.addEventListener("change", renderPublications);
  filters.addEventListener("reset", () => setTimeout(renderPublications, 0));
}

updateLanguage();
if (recordPage) loadRecords();
