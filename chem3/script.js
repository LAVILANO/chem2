/* =========================================================
   CHEMISTRY HUB – WEBSITE SCRIPT (home page + documents page)
   Books come from data.js (created by the admin dashboard).
   ========================================================= */


/* ---------- 1. Settings and data ---------- */

const PAGE = document.body.dataset.page;   // "home" or "documents"
const HOME_LIMIT = 6;                      // books shown on the home page
const PAGE_SIZE = 12;                      // books per click on the documents page

const COLORS = [
  "#0B2A5B", "#1D3FA8", "#0F766E", "#B45309",
  "#6D28D9", "#0E7490", "#15803D", "#BE185D"
];

const $ = id => document.getElementById(id);

// Data from data.js
let siteData = window.CHEMHUB_DATA;

// Show a clear red message if data.js was not found
if (!siteData) {
  siteData = { categories: [], resources: [] };

  const problem = document.createElement("div");
  problem.style.cssText =
    "padding:12px 20px;background:#FDE8E8;color:#7F1D1D;font-weight:600;text-align:center";
  problem.textContent =
    "data.js was not found. Put data.js in the same folder as index.html.";
  document.body.prepend(problem);
}

const CATEGORIES = siteData.categories || [];

// All books, newest first
const resources = [...(siteData.resources || [])].sort(
  (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
);

let activeCat = "All";
let query = "";
let sortBy = "new";
let shown = PAGE_SIZE;


/* ---------- 2. Helpers ---------- */

// Makes text safe to place inside HTML
function esc(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, ch => map[ch]);
}

// Makes a file path safe to use in a link (handles spaces)
function fileUrl(path) {
  return esc(encodeURI(path));
}


/* ---------- 3. Categories ---------- */

function renderCategories() {
  const box = $("catList");

  // Home page: each category opens the documents page
  if (PAGE === "home") {
    box.innerHTML = CATEGORIES.map(c =>
      `<a href="documents.html?cat=${encodeURIComponent(c)}">
         ${esc(c)} <span aria-hidden="true">›</span>
       </a>`
    ).join("");
    return;
  }

  // Documents page: each category filters the list
  const all =
    `<button type="button" data-cat="All" aria-pressed="${activeCat === "All"}">
       All documents <span aria-hidden="true">›</span>
     </button>`;

  box.innerHTML = all + CATEGORIES.map(c =>
    `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === activeCat}">
       ${esc(c)} <span aria-hidden="true">›</span>
     </button>`
  ).join("");
}


/* ---------- 4. Book cards ---------- */

function cardHtml(r) {
  const color = COLORS[resources.indexOf(r) % COLORS.length];
  const shortTitle = r.title.split(" ").slice(0, 2).join(" ");

  return `
    <article class="card">
      <div class="card-top">
        <div class="cover" style="background:${color}">
          <span>${esc(shortTitle)}</span>
          <small>Chemistry Hub</small>
        </div>
        <div>
          <h3>${esc(r.title)}</h3>
          <p>${esc(r.type)} • ${esc(r.size)}</p>
          <p>${esc(r.cat)}</p>
        </div>
      </div>
      <div class="card-actions">
        <a class="btn-blue" href="${fileUrl(r.file)}" target="_blank" rel="noopener">Open book</a>
        <a class="btn-blue btn-download" href="${fileUrl(r.file)}" download>⬇ Download</a>
      </div>
    </article>`;
}

function emptyHtml(message) {
  return `<div class="empty">${message}</div>`;
}


/* ---------- 5. Home page: only the newest 6 ---------- */

function renderHome() {
  const latest = resources.slice(0, HOME_LIMIT);

  $("grid").innerHTML = latest.length
    ? latest.map(cardHtml).join("")
    : emptyHtml("No books yet. Check back soon.");
}


/* ---------- 6. Documents page: all books ---------- */

function getFilteredList() {
  const q = query.trim().toLowerCase();

  const list = resources.filter(r => {
    const matchCategory = activeCat === "All" || r.cat === activeCat;
    const matchSearch = !q || (r.title + " " + r.cat).toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  if (sortBy === "old") {
    list.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
  }

  if (sortBy === "title") {
    list.sort((a, b) => a.title.localeCompare(b.title));
  }

  return list;
}

function renderDocuments() {
  const list = getFilteredList();
  const visible = list.slice(0, shown);

  $("grid").innerHTML = visible.length
    ? visible.map(cardHtml).join("")
    : emptyHtml("No documents found. Try another search or category.");

  $("count").textContent = list.length
    ? `Showing ${visible.length} of ${list.length} document${list.length === 1 ? "" : "s"}`
    : "";

  // "Show more" button appears only when there are more books to show
  $("moreBtn").hidden = list.length <= shown;
}


/* ---------- 7. Start: home page ---------- */

if (PAGE === "home") {
  renderCategories();
  renderHome();

  // Contact form (demo)
  $("contactForm").addEventListener("submit", e => {
    e.preventDefault();
    $("contactMsg").textContent =
      "Thank you. Your message is ready to send once the form is connected to email.";
    e.target.reset();
  });
}


/* ---------- 8. Start: documents page ---------- */

if (PAGE === "documents") {

  // Read ?cat=... and ?q=... from the address (sent from the home page)
  const params = new URLSearchParams(location.search);
  const catFromUrl = params.get("cat");

  if (catFromUrl && CATEGORIES.includes(catFromUrl)) {
    activeCat = catFromUrl;
  }

  query = params.get("q") || "";
  $("q").value = query;

  // Category buttons
  $("catList").addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;

    activeCat = button.dataset.cat;
    shown = PAGE_SIZE;
    renderCategories();
    renderDocuments();
  });

  // Search
  $("q").addEventListener("input", e => {
    query = e.target.value;
    shown = PAGE_SIZE;
    renderDocuments();
  });

  // Sort
  $("sortBy").addEventListener("change", e => {
    sortBy = e.target.value;
    shown = PAGE_SIZE;
    renderDocuments();
  });

  // Show more
  $("moreBtn").addEventListener("click", () => {
    shown += PAGE_SIZE;
    renderDocuments();
  });

  renderCategories();
  renderDocuments();
}