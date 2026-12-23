/* =========================================================
   CHEMISTRY HUB – ADMIN DASHBOARD SCRIPT
   Data is saved in this browser (localStorage).
   ========================================================= */


/* ---------- 1. Settings and sample data ---------- */

const STORAGE_KEY = "chemhub_admin_v1";
const SESSION_KEY = "chemhub_admin_session";
const DEFAULT_PASSWORD = "chem123";

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString();
}

function sampleData() {
  return {
    password: DEFAULT_PASSWORD,

    profile: {
      name: "",
      school: "",
      email: "",
      phone: "",
      hours: ""
    },

    categories: [
      "Chemistry Textbooks",
      "Study Notes",
      "Past Papers & Exams",
      "Lab Manuals",
      "Study Guides",
      "Other Chemistry Files"
    ],

    // Sample items. Delete them and add your real files.
    resources: [
      { id: 1, title: "General Chemistry Book",     cat: "Chemistry Textbooks", type: "PDF",  size: "5.8 MB", downloads: 128, date: daysAgo(9), file: "files/general-chemistry.pdf" },
      { id: 2, title: "Organic Chemistry Notes",    cat: "Study Notes",         type: "PDF",  size: "2.3 MB", downloads: 96,  date: daysAgo(7), file: "files/organic-notes.pdf" },
      { id: 3, title: "Inorganic Chemistry Book",   cat: "Chemistry Textbooks", type: "PDF",  size: "4.1 MB", downloads: 74,  date: daysAgo(5), file: "files/inorganic-chemistry.pdf" },
      { id: 4, title: "Chemistry Past Papers",      cat: "Past Papers & Exams", type: "PDF",  size: "3.7 MB", downloads: 143, date: daysAgo(3), file: "files/past-papers.pdf" },
      { id: 5, title: "Chemistry Lab Manual",       cat: "Lab Manuals",         type: "DOCX", size: "2.8 MB", downloads: 41,  date: daysAgo(1), file: "files/lab-manual.docx" }
    ],

    messages: [
      { id: 1, name: "Student A", text: "Could you please add the physical chemistry past papers?", date: daysAgo(1), read: false },
      { id: 2, name: "Student B", text: "The organic chemistry notes helped me a lot. Thank you!", date: daysAgo(2), read: false },
      { id: 3, name: "Student C", text: "Is there a periodic table guide for first-year students?", date: daysAgo(4), read: true }
    ]
  };
}


/* ---------- 2. Load and save ---------- */

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.resources) return saved;
  } catch (error) {
    // If the saved data is broken, start again
  }

  const base = sampleData();

  // Start from the published website data if it exists
  if (window.CHEMHUB_DATA) {
    base.categories = window.CHEMHUB_DATA.categories;
    base.resources = window.CHEMHUB_DATA.resources.map((r, index) => ({
      id: index + 1,
      downloads: 0,
      date: new Date().toISOString(),
      ...r
    }));
    base.messages = [];
  }

  return base;
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let data = loadData();


/* ---------- 3. Helpers ---------- */

const $ = id => document.getElementById(id);

function esc(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, ch => map[ch]);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

let toastTimer;
function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
}

function unreadCount() {
  return data.messages.filter(m => !m.read).length;
}


/* ---------- 4. Login and logout ---------- */

function showApp() {
  $("loginView").hidden = true;
  $("appView").hidden = false;
  renderAll();
  setPage("overview");
}

function showLogin() {
  $("appView").hidden = true;
  $("loginView").hidden = false;
  $("password").value = "";
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();

  if ($("password").value === data.password) {
    sessionStorage.setItem(SESSION_KEY, "yes");
    $("loginError").textContent = "";
    showApp();
  } else {
    $("loginError").textContent = "Wrong password. Try again.";
  }
});

$("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
});


/* ---------- 5. Pages and menu ---------- */

const TITLES = {
  overview: "Overview",
  resources: "Resources",
  upload: "Upload",
  categories: "Categories",
  messages: "Messages",
  settings: "Settings"
};

function setPage(name) {
  document.querySelectorAll(".page").forEach(page => {
    page.hidden = page.id !== "page-" + name;
  });

  document.querySelectorAll("#menu .menu-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
  });

  $("pageTitle").textContent = TITLES[name];
  $("sidebar").classList.remove("open");
  window.scrollTo(0, 0);
}

$("menu").addEventListener("click", e => {
  const button = e.target.closest("[data-page]");
  if (button) setPage(button.dataset.page);
});

document.addEventListener("click", e => {
  const link = e.target.closest("[data-goto]");
  if (link) setPage(link.dataset.goto);
});

$("menuToggle").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});


/* ---------- 6. Overview page ---------- */

function renderOverview() {
  const totalDownloads = data.resources.reduce((sum, r) => sum + r.downloads, 0);

  $("statResources").textContent = data.resources.length;
  $("statDownloads").textContent = totalDownloads;
  $("statCategories").textContent = data.categories.length;
  $("statMessages").textContent = unreadCount();

  // Downloads by category
  const totals = data.categories.map(cat => ({
    name: cat,
    count: data.resources
      .filter(r => r.cat === cat)
      .reduce((sum, r) => sum + r.downloads, 0)
  }));

  const biggest = Math.max(1, ...totals.map(t => t.count));

  $("chart").innerHTML = totals.map(t => `
    <div class="bar-row">
      <span>${esc(t.name)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(t.count / biggest) * 100}%"></div></div>
      <span class="bar-value">${t.count}</span>
    </div>`).join("") || `<div class="empty">No categories yet.</div>`;

  // Recent uploads
  const recent = [...data.resources]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  $("recentList").innerHTML = recent.map(r => `
    <li>
      <div class="list-main">
        <b>${esc(r.title)}</b>
        <small>${esc(r.cat)} • ${formatDate(r.date)}</small>
      </div>
      <span class="tag">${esc(r.type)}</span>
    </li>`).join("") || `<li class="empty">No resources yet.</li>`;

  // Latest messages
  const latest = [...data.messages]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  $("latestMessages").innerHTML = latest.map(m => `
    <li>
      <div class="list-main">
        <b>${esc(m.name)}</b>
        <small>${esc(m.text)}</small>
      </div>
      ${m.read ? "" : '<span class="unread" title="Unread"></span>'}
    </li>`).join("") || `<li class="empty">No messages yet.</li>`;
}


/* ---------- 7. Resources page ---------- */

function fillCategorySelects() {
  const options = data.categories.map(c => `<option>${esc(c)}</option>`).join("");

  $("upCat").innerHTML = options;
  $("edCat").innerHTML = options;

  const current = $("resCat").value;
  $("resCat").innerHTML = `<option value="">All categories</option>` + options;
  $("resCat").value = data.categories.includes(current) ? current : "";
}

function renderResources() {
  const search = $("resSearch").value.trim().toLowerCase();
  const category = $("resCat").value;
  const sort = $("resSort").value;

  let list = data.resources.filter(r =>
    (!category || r.cat === category) &&
    (!search || (r.title + " " + r.cat).toLowerCase().includes(search))
  );

  list.sort((a, b) => {
    if (sort === "old") return new Date(a.date) - new Date(b.date);
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "downloads") return b.downloads - a.downloads;
    return new Date(b.date) - new Date(a.date);
  });

  $("resTable").innerHTML = list.map(r => `
    <tr>
      <td><b>${esc(r.title)}</b></td>
      <td><span class="tag">${esc(r.cat)}</span></td>
      <td>${esc(r.type)}</td>
      <td>${esc(r.size)}</td>
      <td>${r.downloads}</td>
      <td>${formatDate(r.date)}</td>
      <td>
        <div class="list-actions">
          <button class="btn-small" data-action="edit" data-id="${r.id}">Edit</button>
          <button class="btn-small danger" data-action="delete" data-id="${r.id}">Delete</button>
        </div>
      </td>
    </tr>`).join("") ||
    `<tr><td colspan="7" class="empty">No resources found.</td></tr>`;
}

["resSearch", "resCat", "resSort"].forEach(id => {
  $(id).addEventListener("input", renderResources);
});

$("resTable").addEventListener("click", e => {
  const button = e.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);

  if (button.dataset.action === "edit") openEdit(id);
  if (button.dataset.action === "delete") deleteResource(id);
});

function deleteResource(id) {
  const item = data.resources.find(r => r.id === id);
  if (!item) return;

  if (!confirm(`Delete "${item.title}"?`)) return;

  data.resources = data.resources.filter(r => r.id !== id);
  saveData();
  renderAll();
  toast("Resource deleted.");
}


/* ---------- 8. Edit dialog ---------- */

let editingId = null;

function openEdit(id) {
  const item = data.resources.find(r => r.id === id);
  if (!item) return;

  editingId = id;
  $("edTitle").value = item.title;
  $("edCat").value = item.cat;
  $("edFile").value = item.file;
  $("editDialog").showModal();
}

$("editForm").addEventListener("submit", () => {
  const item = data.resources.find(r => r.id === editingId);
  if (!item) return;

  item.title = $("edTitle").value.trim();
  item.cat = $("edCat").value;
  item.file = $("edFile").value.trim();

  saveData();
  renderAll();
  toast("Changes saved.");
});

$("edCancel").addEventListener("click", () => $("editDialog").close());


/* ---------- 9. Upload page ---------- */

const drop = $("drop");
const fileInput = $("file");
let pickedFile = null;

function pickFile(file) {
  if (!file) return;

  pickedFile = file;
  $("dropText").textContent = file.name;

  if (!$("upTitle").value) {
    $("upTitle").value = file.name.replace(/\.[^.]+$/, "");
  }
}

fileInput.addEventListener("change", () => pickFile(fileInput.files[0]));

["dragenter", "dragover"].forEach(name => {
  drop.addEventListener(name, e => {
    e.preventDefault();
    drop.classList.add("over");
  });
});

["dragleave", "drop"].forEach(name => {
  drop.addEventListener(name, e => {
    e.preventDefault();
    drop.classList.remove("over");
  });
});

drop.addEventListener("drop", e => pickFile(e.dataTransfer.files[0]));

$("uploadForm").addEventListener("submit", e => {
  e.preventDefault();

  if (!pickedFile) {
    toast("Choose a file first.");
    return;
  }

  const megabytes = pickedFile.size / 1048576;

  data.resources.push({
    id: nextId(data.resources),
    title: $("upTitle").value.trim(),
    cat: $("upCat").value,
    type: (pickedFile.name.split(".").pop() || "FILE").toUpperCase(),
    size: (megabytes < 0.1 ? "<0.1" : megabytes.toFixed(1)) + " MB",
    downloads: 0,
    date: new Date().toISOString(),
    file: "files/" + pickedFile.name
  });

  saveData();
  e.target.reset();
  pickedFile = null;
  $("dropText").textContent = "Drag a file here or click to choose";

  renderAll();
  setPage("resources");
  toast("Resource added. Remember to copy the file into the files folder.");
});


/* ---------- 10. Categories page ---------- */

function renderCategories() {
  $("catList").innerHTML = data.categories.map((cat, index) => {
    const count = data.resources.filter(r => r.cat === cat).length;

    return `
      <li>
        <div class="list-main">
          <b>${esc(cat)}</b>
          <small>${count} resource${count === 1 ? "" : "s"}</small>
        </div>
        <div class="list-actions">
          <button class="btn-small" data-action="rename" data-index="${index}">Rename</button>
          <button class="btn-small danger" data-action="remove" data-index="${index}">Delete</button>
        </div>
      </li>`;
  }).join("") || `<li class="empty">No categories yet.</li>`;
}

$("catForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("catName").value.trim();
  if (!name) return;

  if (data.categories.some(c => c.toLowerCase() === name.toLowerCase())) {
    toast("That category already exists.");
    return;
  }

  data.categories.push(name);
  saveData();
  e.target.reset();
  renderAll();
  toast("Category added.");
});

$("catList").addEventListener("click", e => {
  const button = e.target.closest("[data-action]");
  if (!button) return;

  const index = Number(button.dataset.index);
  const oldName = data.categories[index];

  if (button.dataset.action === "rename") {
    const newName = (prompt("New name for this category:", oldName) || "").trim();
    if (!newName || newName === oldName) return;

    data.categories[index] = newName;
    data.resources.forEach(r => {
      if (r.cat === oldName) r.cat = newName;
    });

    saveData();
    renderAll();
    toast("Category renamed.");
  }

  if (button.dataset.action === "remove") {
    const inUse = data.resources.some(r => r.cat === oldName);

    if (inUse) {
      toast("Move or delete its resources first.");
      return;
    }

    if (!confirm(`Delete the category "${oldName}"?`)) return;

    data.categories.splice(index, 1);
    saveData();
    renderAll();
    toast("Category deleted.");
  }
});


/* ---------- 11. Messages page ---------- */

function renderMessages() {
  const list = [...data.messages].sort((a, b) => new Date(b.date) - new Date(a.date));

  $("msgList").innerHTML = list.map(m => `
    <li class="msg-item">
      ${m.read ? '<span style="width:10px"></span>' : '<span class="unread" title="Unread"></span>'}
      <div class="list-main">
        <b>${esc(m.name)}</b>
        <small>${formatDate(m.date)}</small>
        <p>${esc(m.text)}</p>
      </div>
      <div class="list-actions">
        <button class="btn-small" data-action="toggle" data-id="${m.id}">${m.read ? "Mark unread" : "Mark read"}</button>
        <button class="btn-small danger" data-action="remove" data-id="${m.id}">Delete</button>
      </div>
    </li>`).join("") || `<li class="empty">No messages yet.</li>`;
}

$("msgList").addEventListener("click", e => {
  const button = e.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);

  if (button.dataset.action === "toggle") {
    const message = data.messages.find(m => m.id === id);
    if (message) message.read = !message.read;
  }

  if (button.dataset.action === "remove") {
    if (!confirm("Delete this message?")) return;
    data.messages = data.messages.filter(m => m.id !== id);
  }

  saveData();
  renderAll();
});


/* ---------- 12. Settings page ---------- */

function renderSettings() {
  const p = data.profile;

  $("pfName").value = p.name;
  $("pfSchool").value = p.school;
  $("pfEmail").value = p.email;
  $("pfPhone").value = p.phone;
  $("pfHours").value = p.hours;
}

$("profileForm").addEventListener("submit", e => {
  e.preventDefault();

  data.profile = {
    name: $("pfName").value.trim(),
    school: $("pfSchool").value.trim(),
    email: $("pfEmail").value.trim(),
    phone: $("pfPhone").value.trim(),
    hours: $("pfHours").value.trim()
  };

  saveData();
  renderAll();
  toast("Profile saved.");
});

$("passForm").addEventListener("submit", e => {
  e.preventDefault();

  if ($("oldPass").value !== data.password) {
    toast("Current password is wrong.");
    return;
  }

  data.password = $("newPass").value;
  saveData();
  e.target.reset();
  toast("Password updated.");
});


/* ---------- 13. Data tools ---------- */

// Builds the lines to paste into the website's script.js
// Builds the full text of data.js
function buildDataFile() {
  const payload = {
    categories: data.categories,
    resources: data.resources.map(r => ({
      id: r.id,
      title: r.title,
      cat: r.cat,
      type: r.type,
      size: r.size,
      file: r.file,
      date: r.date
    }))
  };

  return "// Chemistry Hub – website data.\n" +
         "// The admin dashboard creates this file. Replace it to publish changes.\n\n" +
         "window.CHEMHUB_DATA = " + JSON.stringify(payload, null, 2) + ";\n";
}

function buildWebsiteCode() {
  return buildDataFile();
}

// "Download data.js" button
$("publishBtn").addEventListener("click", () => {
  const blob = new Blob([buildDataFile()], { type: "text/javascript" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = "data.js";
  link.click();

  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  toast("data.js downloaded. Put it in your website folder.");
});

$("exportBtn").addEventListener("click", () => {
  $("exportText").value = buildWebsiteCode();
  $("exportDialog").showModal();
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("exportText").value;

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    $("exportText").select();
    document.execCommand("copy");
  }

  toast("Copied.");
});

$("exportClose").addEventListener("click", () => $("exportDialog").close());



$("clearBtn").addEventListener("click", () => {
  if (!confirm("Delete ALL resources, categories and messages? This cannot be undone.")) return;

  data.resources = [];
  data.messages = [];
  data.categories = [];

  saveData();
  renderAll();
  toast("All data deleted.");
});


/* ---------- 14. Draw everything ---------- */

function renderAll() {
  // Top bar name and avatar
  const name = data.profile.name || "Teacher";
  $("userName").textContent = name;
  $("avatar").textContent = name.charAt(0).toUpperCase();

  // Unread badge in the menu
  const unread = unreadCount();
  $("msgBadge").textContent = unread;
  $("msgBadge").hidden = unread === 0;

  fillCategorySelects();
  renderOverview();
  renderResources();
  renderCategories();
  renderMessages();
  renderSettings();
}


/* ---------- 15. Start ---------- */

if (sessionStorage.getItem(SESSION_KEY) === "yes") {
  showApp();
}