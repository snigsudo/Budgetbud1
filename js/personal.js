let expenses = [];
let chart;

document.addEventListener("DOMContentLoaded", () => {
  expenses = JSON.parse(localStorage.getItem("personalExpenses")) || [];
  loadExpenses();
  updateSummary();
  generateChart();

  document.getElementById("addExpenseBtn")
    .addEventListener("click", addExpense);

  document.getElementById("setTargetBtn")
    .addEventListener("click", setTarget);
});

function goBack() {
  window.location.href = "dashboard.html";
}

function addExpense() {
  const category = document.getElementById("category").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const date = document.getElementById("expenseDate").value;

  if (!category || isNaN(amount) || amount <= 0 || !date) {
    alert("Fill all fields correctly.");
    return;
  }

  expenses.push({ category, amount, date });
  localStorage.setItem("personalExpenses", JSON.stringify(expenses));

  loadExpenses();
  updateSummary();
  generateChart();
}

function loadExpenses() {
  const table = document.getElementById("expenseTable");
  table.innerHTML = "";

  expenses.forEach((exp, index) => {
    table.innerHTML += `
      <tr>
        <td>${exp.category}</td>
        <td>₹${exp.amount}</td>
        <td>${exp.date}</td>
        <td><button onclick="deleteExpense(${index})">X</button></td>
      </tr>
    `;
  });
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  localStorage.setItem("personalExpenses", JSON.stringify(expenses));
  loadExpenses();
  updateSummary();
  generateChart();
}

function setTarget() {
  const target = parseFloat(document.getElementById("monthlyTarget").value);
  if (isNaN(target) || target <= 0) {
    alert("Enter valid target.");
    return;
  }
  localStorage.setItem("monthlyTarget", target);
  updateSummary();
}

function updateSummary() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const target = parseFloat(localStorage.getItem("monthlyTarget")) || 0;
  const remaining = target - total;

  document.getElementById("totalSpent").innerText = total;
  document.getElementById("remaining").innerText = remaining;

  const status = document.getElementById("budgetStatus");
  const insight = document.getElementById("insightText");

  if (target === 0) {
    status.innerText = "Set a target.";
    insight.innerText = "Set a monthly budget to receive insights.";
    return;
  }

  if (total <= target) {
    status.innerHTML = "<span class='success'>Within Budget</span>";
    insight.innerText = "You're managing spending well.";
  } else {
    status.innerHTML = "<span class='warning'>Budget Exceeded</span>";
    insight.innerText = "Warning: You exceeded your monthly target.";
  }
}

function generateChart() {
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (chart) chart.destroy();

  chart = new Chart(
    document.getElementById("categoryChart"),
    {
      type: "pie",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ["#8b85e9","#a29bfe","#6c5ce7","#81ecec","#ff7675"]
        }]
      }
    }
  );
}
