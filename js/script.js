// ==================================================
// AUTHENTICATION (USED ACROSS ALL PAGES)
// ==================================================

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function protectPage() {
  if (!getCurrentUser()) {
    window.location.href = "index.html";
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// ==================================================
// PERSONAL DASHBOARD – FULL FEATURE SET
// ==================================================

let personalChart = null;

// ---------- STORAGE ----------
function getPersonalExpenses() {
  return JSON.parse(localStorage.getItem("personalExpenses")) || [];
}

function savePersonalExpenses(data) {
  localStorage.setItem("personalExpenses", JSON.stringify(data));
}

function getMonthlyTarget() {
  return Number(localStorage.getItem("monthlyTarget")) || 0;
}

function saveMonthlyTarget(value) {
  localStorage.setItem("monthlyTarget", value);
}

// ---------- ADD EXPENSE ----------
function addPersonalExpense() {
  const category = document.getElementById("pCategory").value.trim();
  const amount = Number(document.getElementById("pAmount").value);
  const msg = document.getElementById("personalMsg");

  if (!category || amount <= 0) {
    msg.innerText = "Please enter a valid category and positive amount.";
    return;
  }

  const expenses = getPersonalExpenses();
  expenses.push({ category, amount });
  savePersonalExpenses(expenses);

  document.getElementById("pCategory").value = "";
  document.getElementById("pAmount").value = "";
  msg.innerText = "";

  refreshPersonalDashboard();
}

// ---------- DELETE EXPENSE ----------
function deletePersonalExpense(index) {
  const expenses = getPersonalExpenses();
  expenses.splice(index, 1);
  savePersonalExpenses(expenses);
  refreshPersonalDashboard();
}

// ---------- MONTHLY TARGET ----------
function setMonthlyTarget() {
  const target = Number(document.getElementById("monthlyTargetInput").value);
  const msg = document.getElementById("targetMsg");

  if (target <= 0) {
    msg.innerText = "Please enter a valid target amount.";
    return;
  }

  saveMonthlyTarget(target);
  msg.innerText = "Monthly target set successfully.";
  refreshPersonalDashboard();
}

// ---------- LOAD & PROCESS ----------
function refreshPersonalDashboard() {
  loadPersonalExpenses();
  updatePersonalChart();
}

function loadPersonalExpenses() {
  const list = document.getElementById("personalList");
  const totalEl = document.getElementById("personalTotal");
  const emptyMsg = document.getElementById("emptyState");
  const targetStatus = document.getElementById("targetStatus");

  list.innerHTML = "";
  let total = 0;

  const expenses = getPersonalExpenses();
  const target = getMonthlyTarget();

  if (expenses.length === 0) {
    emptyMsg.innerText = "No personal expenses recorded yet.";
    totalEl.innerText = "0";
    targetStatus.innerText = "";
    return;
  }

  emptyMsg.innerText = "";

  expenses.forEach((e, i) => {
    total += e.amount;
    list.innerHTML += `
      <div class="list-item">
        ${e.category} — ₹${e.amount}
        <span class="delete" onclick="deletePersonalExpense(${i})">🗑</span>
      </div>
    `;
  });

  totalEl.innerText = total;

  if (target > 0) {
    if (total > target) {
      targetStatus.innerText = "⚠ You have exceeded your monthly spending target.";
    } else {
      targetStatus.innerText = `₹${target - total} remaining before reaching your target.`;
    }
  }
}

// ---------- PIE CHART ----------
function updatePersonalChart() {
  const expenses = getPersonalExpenses();
  const chartMsg = document.getElementById("chartMsg");

  if (expenses.length === 0) {
    chartMsg.style.display = "block";
    if (personalChart) personalChart.destroy();
    return;
  }

  chartMsg.style.display = "none";

  const categoryTotals = {};
  expenses.forEach(e => {
    categoryTotals[e.category] =
      (categoryTotals[e.category] || 0) + e.amount;
  });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (personalChart) personalChart.destroy();

  personalChart = new Chart(document.getElementById("personalChart"), {
    type: "pie",
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: [
          "#6366f1",
          "#22c55e",
          "#f97316",
          "#ef4444",
          "#0ea5e9"
        ]
      }]
    }
  });
}
