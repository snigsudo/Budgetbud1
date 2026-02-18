let proChart = null;

document.addEventListener("DOMContentLoaded", () => {

    // Attach button listeners safely
    document.getElementById("backBtn")
        .addEventListener("click", () => {
            window.location.href = "dashboard.html";
        });

    document.getElementById("addExpenseBtn")
        .addEventListener("click", addProfessionalExpense);

    document.getElementById("addReminderBtn")
        .addEventListener("click", addReminder);

    document.getElementById("addNoteBtn")
        .addEventListener("click", addNote);

    document.getElementById("calcTaxBtn")
        .addEventListener("click", updateProChart);

    renderExpenses();
    renderReminders();
    renderNotes();
    updateProChart();
});

/* =============================
   STORAGE HELPERS
============================= */

function getUserKey(key) {
    const user = localStorage.getItem("currentUser");
    if (!user) return null;
    return user + "_" + key;
}

/* =============================
   PROFESSIONAL EXPENSES
============================= */

function getExpenses() {
    const key = getUserKey("proExpenses");
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveExpenses(data) {
    const key = getUserKey("proExpenses");
    localStorage.setItem(key, JSON.stringify(data));
}

function addProfessionalExpense() {

    const title = document.getElementById("proTitle").value.trim();
    const amount = parseFloat(document.getElementById("proAmount").value);
    const category = document.getElementById("proCategory").value;
    const deductible = document.getElementById("isDeductible").checked;

    if (!title || isNaN(amount) || amount <= 0 || !category) {
        alert("Fill all fields correctly.");
        return;
    }

    const expenses = getExpenses();

    expenses.push({
        title,
        amount,
        category,
        deductible
    });

    saveExpenses(expenses);

    document.getElementById("proTitle").value = "";
    document.getElementById("proAmount").value = "";
    document.getElementById("proCategory").value = "";
    document.getElementById("isDeductible").checked = false;

    renderExpenses();
    updateProChart();
}

function deleteExpense(index) {
    const expenses = getExpenses();
    expenses.splice(index, 1);
    saveExpenses(expenses);
    renderExpenses();
    updateProChart();
}

function renderExpenses() {
    const container = document.getElementById("expenseList");
    const expenses = getExpenses();

    container.innerHTML = "";

    expenses.forEach((exp, index) => {
        container.innerHTML += `
            <div class="list-item">
                <div>
                    <strong>${exp.title}</strong> - ₹${exp.amount}
                    <br>
                    <span class="small">
                        ${exp.category}
                        ${exp.deductible ? "| Tax Deductible" : ""}
                    </span>
                </div>
                <button class="danger-btn" onclick="deleteExpense(${index})">
                    Delete
                </button>
            </div>
        `;
    });
}

/* =============================
   REMINDERS
============================= */

function getReminders() {
    const key = getUserKey("reminders");
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveReminders(data) {
    const key = getUserKey("reminders");
    localStorage.setItem(key, JSON.stringify(data));
}

function addReminder() {
    const title = document.getElementById("reminderTitle").value.trim();
    const date = document.getElementById("reminderDate").value;

    if (!title || !date) {
        alert("Fill reminder properly.");
        return;
    }

    const reminders = getReminders();
    reminders.push({ title, date });

    saveReminders(reminders);

    document.getElementById("reminderTitle").value = "";
    document.getElementById("reminderDate").value = "";

    renderReminders();
}

function deleteReminder(index) {
    const reminders = getReminders();
    reminders.splice(index, 1);
    saveReminders(reminders);
    renderReminders();
}

function renderReminders() {
    const container = document.getElementById("reminderList");
    const reminders = getReminders();

    container.innerHTML = "";

    reminders.forEach((rem, index) => {
        container.innerHTML += `
            <div class="list-item">
                ${rem.title} - ${rem.date}
                <button class="danger-btn" onclick="deleteReminder(${index})">
                    Delete
                </button>
            </div>
        `;
    });
}

/* =============================
   NOTES
============================= */

function getNotes() {
    const key = getUserKey("notes");
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveNotes(data) {
    const key = getUserKey("notes");
    localStorage.setItem(key, JSON.stringify(data));
}

function addNote() {
    const content = document.getElementById("noteContent").value.trim();

    if (!content) {
        alert("Note cannot be empty.");
        return;
    }

    const notes = getNotes();
    notes.push({ content });

    saveNotes(notes);

    document.getElementById("noteContent").value = "";

    renderNotes();
}

function deleteNote(index) {
    const notes = getNotes();
    notes.splice(index, 1);
    saveNotes(notes);
    renderNotes();
}

function renderNotes() {
    const container = document.getElementById("noteList");
    const notes = getNotes();

    container.innerHTML = "";

    notes.forEach((note, index) => {
        container.innerHTML += `
            <div class="list-item">
                ${note.content}
                <button class="danger-btn" onclick="deleteNote(${index})">
                    Delete
                </button>
            </div>
        `;
    });
}

/* =============================
   CHART + TAX
============================= */

function updateProChart() {

    const expenses = getExpenses();

    let total = 0;
    let deductibleTotal = 0;
    const categoryTotals = {};

    expenses.forEach(exp => {
        total += exp.amount;

        if (exp.deductible) {
            deductibleTotal += exp.amount;
        }

        categoryTotals[exp.category] =
            (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    const ctx = document.getElementById("proChart");

    if (proChart) proChart.destroy();

    proChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Professional Spending (₹)",
                data: data
            }]
        }
    });

    const taxRate = parseFloat(document.getElementById("taxRate").value);

    if (!isNaN(taxRate)) {
        const taxSaved = deductibleTotal * (taxRate / 100);

        document.getElementById("taxInsight").innerHTML =
            `Total: ₹${total.toFixed(2)}<br>
             Deductible: ₹${deductibleTotal.toFixed(2)}<br>
             Estimated Tax Saved: ₹${taxSaved.toFixed(2)}`;
    }
}
