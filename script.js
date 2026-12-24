const STORAGE_KEY = "interntrack_applications_v1";

// Load saved applications or start with an empty array
let applications = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// DOM elements
const appForm = document.getElementById("appForm");
const appList = document.getElementById("appList");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const demoBtn = document.getElementById("demoBtn");
const clearBtn = document.getElementById("clearBtn");

// Prevent XSS when inserting user text into HTML
function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function updateStats() {
  const total = applications.length;
  const interviews = applications.filter((a) => a.status === "Interview").length;
  const offers = applications.filter((a) => a.status === "Offer").length;
  const positiveResponses = applications.filter((a) =>
    ["Assignment", "Interview", "Offer"].includes(a.status)
  ).length;

  const rate = total > 0 ? Math.round((positiveResponses / total) * 100) : 0;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statInterviews").textContent = interviews;
  document.getElementById("statOffers").textContent = offers;
  document.getElementById("statRate").textContent = `${rate}%`;
  renderChart();
}

function renderList() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = filterStatus.value;

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(query) ||
      app.role.toLowerCase().includes(query);
    const matchesStatus =
      selectedStatus === "All" || app.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  updateStats();

  if (filtered.length === 0) {
    appList.innerHTML = `
      <div class="empty-state">
        No applications found. Add one above or click <strong>Load Demo Data</strong>.
      </div>
    `;
    return;
  }

  const statuses = ["Applied", "Assignment", "Interview", "Offer", "Rejected"];

  appList.innerHTML = filtered
    .map((app) => {
      const options = statuses
        .map(
          (st) =>
            `<option value="${st}" ${app.status === st ? "selected" : ""}>${st}</option>`
        )
        .join("");

      const linkMarkup = app.link
        ? ` • <a href="${escapeHtml(app.link)}" target="_blank" rel="noopener noreferrer">View Post</a>`
        : "";

      return `
        <article class="app-card" data-id="${app.id}">
          <div class="app-info">
            <h3>${escapeHtml(app.company)} — ${escapeHtml(app.role)}</h3>
            <p class="app-meta">
              ${escapeHtml(app.platform)} • Added ${app.date}${linkMarkup}
            </p>
          </div>
          <div class="app-actions">
            <select class="status-select status-${app.status}" data-action="status">
              ${options}
            </select>
            <button class="btn btn-danger-outline" data-action="delete">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

// Add new application
appForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newApp = {
    id: Date.now().toString(),
    company: document.getElementById("company").value.trim(),
    role: document.getElementById("role").value.trim(),
    platform: document.getElementById("platform").value,
    status: document.getElementById("status").value,
    link: document.getElementById("link").value.trim(),
    date: new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  };

  applications.unshift(newApp);
  saveData();
  appForm.reset();
  renderList();
});

// Event delegation for status changes and deletes
appList.addEventListener("change", (e) => {
  if (e.target.dataset.action !== "status") return;
  const id = e.target.closest(".app-card").dataset.id;
  const target = applications.find((a) => a.id === id);
  if (target) {
    target.status = e.target.value;
    saveData();
    renderList();
  }
});

appList.addEventListener("click", (e) => {
  if (e.target.dataset.action !== "delete") return;
  const id = e.target.closest(".app-card").dataset.id;
  applications = applications.filter((a) => a.id !== id);
  saveData();
  renderList();
});

// Live search & filter
searchInput.addEventListener("input", renderList);
filterStatus.addEventListener("change", renderList);

// Load realistic sample data for recruiters
demoBtn.addEventListener("click", () => {
  applications = [
    {
      id: "1",
      company: "PixelForge Labs",
      role: "Web Development Intern",
      platform: "Wellfound",
      status: "Interview",
      link: "https://wellfound.com",
      date: "18 Dec",
    },
    {
      id: "2",
      company: "FinStack India",
      role: "Frontend Developer Intern",
      platform: "Internshala",
      status: "Assignment",
      link: "https://internshala.com",
      date: "20 Dec",
    },
    {
      id: "3",
      company: "CloudCart Technologies",
      role: "Full-Stack Intern (PHP/JS)",
      platform: "LinkedIn",
      status: "Applied",
      link: "",
      date: "22 Dec",
    },
    {
      id: "4",
      company: "DevSprint Studio",
      role: "Junior Web Intern",
      platform: "Cold DM",
      status: "Offer",
      link: "",
      date: "14 Dec",
    },
  ];
  saveData();
  renderList();
});

// Clear everything
clearBtn.addEventListener("click", () => {
  if (applications.length === 0) return;
  if (confirm("Delete all tracked applications?")) {
    applications = [];
    saveData();
    renderList();
  }
});
let statusChart = null;

function renderChart() {
  if (typeof Chart === "undefined") return;

  const chartWrap = document.getElementById("chartWrap");
  const chartEmpty = document.getElementById("chartEmpty");

  if (applications.length === 0) {
    chartWrap.style.display = "none";
    chartEmpty.style.display = "block";
    if (statusChart) {
      statusChart.destroy();
      statusChart = null;
    }
    return;
  }

  chartWrap.style.display = "block";
  chartEmpty.style.display = "none";

  const labels = ["Applied", "Assignment", "Interview", "Offer", "Rejected"];
  const counts = labels.map(
    (label) => applications.filter((a) => a.status === label).length
  );

  const ctx = document.getElementById("statusChart").getContext("2d");

  // Clear previous chart instance before drawing the updated one
  if (statusChart) {
    statusChart.destroy();
  }

  statusChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: counts,
          backgroundColor: [
            "#3b82f6",
            "#eab308",
            "#a855f7",
            "#22c55e",
            "#ef4444",
          ],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}
// Initial render
renderList();
