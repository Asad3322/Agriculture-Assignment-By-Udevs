let farms = [
  { id: 1, name: "Green Valley Farm" },
  { id: 2, name: "Riverbank Fields" },
  { id: 3, name: "Sunrise Acres" }
];

let farmers = [
  { id: 1, name: "Ahmed Raza", city: "Kasur", phone: "0301-1234567" },
  { id: 2, name: "Hassan Ali", city: "Lahore", phone: "0321-8887722" },
  { id: 3, name: "Saad Khan", city: "Multan", phone: "0333-1044556" }
];

let crops = [
  { id: 101, name: "Wheat", season: "Rabi", area: 30, expected: 52, status: "Growing" },
  { id: 102, name: "Rice", season: "Kharif", area: 18, expected: 40, status: "Planted" },
  { id: 103, name: "Cotton", season: "Kharif", area: 22, expected: 35, status: "Harvested" },
  { id: 104, name: "Sugarcane", season: "Summer", area: 14, expected: 28, status: "Growing" }
];

let yieldMonthly = [
  { m: "Jan", v: 18 }, { m: "Feb", v: 22 }, { m: "Mar", v: 26 }, { m: "Apr", v: 24 },
  { m: "May", v: 30 }, { m: "Jun", v: 34 }, { m: "Jul", v: 33 }, { m: "Aug", v: 38 },
  { m: "Sep", v: 36 }, { m: "Oct", v: 40 }, { m: "Nov", v: 44 }, { m: "Dec", v: 48 }
];

let currentSearch = "";

function $(id) { return document.getElementById(id); }

function totalExpectedYield() {
  let sum = 0;
  for (let i = 0; i < crops.length; i++) sum += Number(crops[i].expected || 0);
  return sum;
}

function statusBadgeClass(status) {
  if (status === "Planted") return "badge text-bg-primary";
  if (status === "Growing") return "badge text-bg-warning";
  if (status === "Harvested") return "badge text-bg-success";
  return "badge text-bg-secondary";
}

function safeText(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showView(viewName) {
  let all = ["dashboard", "crops", "farmers", "reports", "settings"];
  for (let i = 0; i < all.length; i++) {
    let el = $("view-" + all[i]);
    el.classList.toggle("d-none", all[i] !== viewName);
  }
  $("pageTitle").innerText = viewName[0].toUpperCase() + viewName.slice(1);
}

function setActiveMenu(viewName) {
  let buttons = document.querySelectorAll("#menu .menu-item");
  buttons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
}

function renderStats() {
  $("statCrops").innerText = crops.length;
  $("statFarms").innerText = farms.length;
  $("statFarmers").innerText = farmers.length;
  $("statYield").innerText = totalExpectedYield();
}

function renderFarmers() {
  let wrap = $("farmersWrap");
  wrap.innerHTML = "";
  for (let i = 0; i < farmers.length; i++) {
    let f = farmers[i];
    let col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";
    col.innerHTML = `
      <div class="card soft-card h-100">
        <div class="card-body">
          <div class="d-flex justify-content-between">
            <div class="fw-semibold">${safeText(f.name)}</div>
            <span class="badge text-bg-light">Farmer</span>
          </div>
          <div class="small text-muted mt-2">City: ${safeText(f.city)}</div>
          <div class="small text-muted">Phone: ${safeText(f.phone)}</div>
        </div>
      </div>
    `;
    wrap.appendChild(col);
  }
}

function renderReports() {
  let map = {};
  for (let i = 0; i < crops.length; i++) {
    let s = crops[i].season;
    map[s] = (map[s] || 0) + 1;
  }

  let wrap = $("reportsWrap");
  wrap.innerHTML = "";

  Object.keys(map).forEach(season => {
    let col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";
    col.innerHTML = `
      <div class="card soft-card">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center">
            <div class="fw-semibold">${safeText(season)} Season</div>
            <i class="bi bi-clipboard-data"></i>
          </div>
          <div class="display-6 fw-bold mt-2">${map[season]}</div>
          <div class="small text-muted">Total crop records</div>
        </div>
      </div>
    `;
    wrap.appendChild(col);
  });
}

function filteredCrops() {
  if (!currentSearch) return crops;
  let text = currentSearch.toLowerCase();
  return crops.filter(c => {
    let hay = `${c.name} ${c.season} ${c.status} ${c.area} ${c.expected}`.toLowerCase();
    return hay.includes(text);
  });
}

function renderCrops() {
  let tbody = $("tbody");
  tbody.innerHTML = "";

  let list = filteredCrops();
  $("countText").innerText = `${list.length} item${list.length === 1 ? "" : "s"}`;

  for (let i = 0; i < list.length; i++) {
    let c = list[i];

    let tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="text-muted">${i + 1}</td>
      <td>
        <div class="fw-semibold">${safeText(c.name)}</div>
        <div class="small text-muted">ID: ${c.id}</div>
      </td>
      <td>${safeText(c.season)}</td>
      <td>${c.area}</td>
      <td>${c.expected}</td>
      <td><span class="${statusBadgeClass(c.status)}">${safeText(c.status)}</span></td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-1" onclick="openEdit(${c.id})">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteCrop(${c.id})">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function clearForm() {
  $("editId").value = "";
  $("cropName").value = "";
  $("season").value = "";
  $("status").value = "";
  $("area").value = "";
  $("expected").value = "";

  ["cropName","season","status","area","expected"].forEach(id => {
    $(id).classList.remove("is-valid","is-invalid");
  });
}

function openAdd() {
  $("modalTitle").innerText = "Add Crop";
  clearForm();
}

function openEdit(id) {
  let crop = crops.find(x => x.id === id);
  if (!crop) return;

  $("modalTitle").innerText = "Edit Crop";
  $("editId").value = crop.id;
  $("cropName").value = crop.name;
  $("season").value = crop.season;
  $("status").value = crop.status;
  $("area").value = crop.area;
  $("expected").value = crop.expected;

  ["cropName","season","status","area","expected"].forEach(k => {
    $(k).classList.remove("is-valid","is-invalid");
  });

  let modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("cropModal"));
  modal.show();
}

function validateForm() {
  let ok = true;

  let name = $("cropName").value.trim();
  let season = $("season").value;
  let status = $("status").value;
  let area = Number($("area").value);
  let expected = Number($("expected").value);

  if (name.length < 2) { ok = false; $("cropName").classList.add("is-invalid"); }
  else { $("cropName").classList.remove("is-invalid"); $("cropName").classList.add("is-valid"); }

  if (!season) { ok = false; $("season").classList.add("is-invalid"); }
  else { $("season").classList.remove("is-invalid"); $("season").classList.add("is-valid"); }

  if (!status) { ok = false; $("status").classList.add("is-invalid"); }
  else { $("status").classList.remove("is-invalid"); $("status").classList.add("is-valid"); }

  if (!Number.isFinite(area) || area < 1) { ok = false; $("area").classList.add("is-invalid"); }
  else { $("area").classList.remove("is-invalid"); $("area").classList.add("is-valid"); }

  if (!Number.isFinite(expected) || expected < 1) { ok = false; $("expected").classList.add("is-invalid"); }
  else { $("expected").classList.remove("is-invalid"); $("expected").classList.add("is-valid"); }

  return ok;
}

function saveCrop(e) {
  e.preventDefault();
  if (!validateForm()) return;

  let idValue = $("editId").value;
  let name = $("cropName").value.trim();
  let season = $("season").value;
  let status = $("status").value;
  let area = Number($("area").value);
  let expected = Number($("expected").value);

  if (idValue) {
    let id = Number(idValue);
    let idx = crops.findIndex(x => x.id === id);
    if (idx !== -1) {
      crops[idx].name = name;
      crops[idx].season = season;
      crops[idx].status = status;
      crops[idx].area = area;
      crops[idx].expected = expected;
    }
  } else {
    let newId = Math.max(...crops.map(x => x.id)) + 1;
    crops.unshift({ id: newId, name, season, status, area, expected });
  }

  bootstrap.Modal.getInstance(document.getElementById("cropModal")).hide();
  renderCrops();
  renderStats();
  drawAllCharts();
}

function deleteCrop(id) {
  let crop = crops.find(x => x.id === id);
  if (!crop) return;

  let sure = confirm(`Delete "${crop.name}"?`);
  if (!sure) return;

  crops = crops.filter(x => x.id !== id);
  renderCrops();
  renderStats();
  drawAllCharts();
}

function prepareCanvas(canvas) {
  let rect = canvas.getBoundingClientRect();
  let dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  let ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function drawLineChart() {
  let canvas = $("lineChart");
  let pack = prepareCanvas(canvas);
  let ctx = pack.ctx, w = pack.w, h = pack.h;

  let pad = 30;
  let values = yieldMonthly.map(x => x.v);
  let max = Math.max(...values, 1);

  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(13,110,253,.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();

  for (let i = 0; i < values.length; i++) {
    let x = pad + (i * (w - pad * 2) / (values.length - 1));
    let y = (h - pad) - (values[i] / max) * (h - pad * 2);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawBarChart() {
  let canvas = $("barChart");
  let pack = prepareCanvas(canvas);
  let ctx = pack.ctx, w = pack.w, h = pack.h;

  let pad = 30;

  let top = crops.slice().sort((a,b) => b.expected - a.expected).slice(0, 5);
  let labels = top.map(x => x.name);
  let values = top.map(x => x.expected);
  let max = Math.max(...values, 1);

  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.stroke();
  ctx.globalAlpha = 1;

  let barW = (w - pad * 2) / values.length;

  for (let i = 0; i < values.length; i++) {
    let bh = (values[i] / max) * (h - pad * 2);
    let x = pad + i * barW + barW * 0.2;
    let y = (h - pad) - bh;

    ctx.fillStyle = "rgba(25,135,84,.85)";
    ctx.fillRect(x, y, barW * 0.6, bh);

    ctx.fillStyle = "rgba(0,0,0,.65)";
    ctx.font = "12px Arial";
    ctx.fillText(labels[i].slice(0,6), x, h - 10);
  }
}

function drawPieChart() {
  let canvas = $("pieChart");
  let pack = prepareCanvas(canvas);
  let ctx = pack.ctx, w = pack.w, h = pack.h;

  let countMap = {};
  for (let i = 0; i < crops.length; i++) {
    countMap[crops[i].name] = (countMap[crops[i].name] || 0) + 1;
  }

  let labels = Object.keys(countMap);
  let values = labels.map(k => countMap[k]);
  let total = values.reduce((a,b) => a+b, 0) || 1;

  let cx = w / 2;
  let cy = h / 2;
  let r = Math.min(w, h) * 0.33;

  let colors = [
    "rgba(220,53,69,.85)",
    "rgba(13,110,253,.85)",
    "rgba(255,193,7,.85)",
    "rgba(25,135,84,.85)",
    "rgba(108,117,125,.85)"
  ];

  let start = -Math.PI / 2;

  for (let i = 0; i < values.length; i++) {
    let slice = (values[i] / total) * Math.PI * 2;
    let end = start + slice;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    start = end;
  }

  ctx.font = "12px Arial";
  ctx.fillStyle = "rgba(0,0,0,.65)";
  for (let i = 0; i < Math.min(labels.length, 4); i++) {
    ctx.fillText(`${labels[i]}: ${values[i]}`, 8, 18 + i * 16);
  }
}

function drawAllCharts() {
  drawLineChart();
  drawBarChart();
  drawPieChart();
}

function setupEvents() {
  document.querySelectorAll("#menu .menu-item").forEach(btn => {
    btn.addEventListener("click", () => {
      let view = btn.dataset.view;
      setActiveMenu(view);
      showView(view);
      if (window.innerWidth < 992) $("sidebar").classList.remove("show");
    });
  });

  $("btnMobile").addEventListener("click", () => {
    $("sidebar").classList.toggle("show");
  });

  $("btnCollapse").addEventListener("click", () => {
    $("sidebar").classList.toggle("collapsed");
  });

  $("btnLogout").addEventListener("click", () => alert("Logout (mock)."));

  $("btnBell").addEventListener("click", () => {
    $("dot").style.display = "none";
    alert("Notifications (mock).");
  });

  $("search").addEventListener("input", (e) => {
    currentSearch = e.target.value.trim();
    renderCrops();
  });

  $("addBtn").addEventListener("click", openAdd);

  $("form").addEventListener("submit", saveCrop);

  $("toggleDot").addEventListener("change", (e) => {
    $("dot").style.display = e.target.checked ? "block" : "none";
  });

  window.addEventListener("resize", () => {
    drawAllCharts();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  $("year").innerText = new Date().getFullYear();
  setupEvents();
  renderStats();
  renderCrops();
  renderFarmers();
  renderReports();
  drawAllCharts();
});
