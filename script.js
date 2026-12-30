// BUDGET PLANNER PROJECT

let envelopes = [];
let income = 0;


// SAVE DATA IN LOCAL STORAGE

function saveData() {
    localStorage.setItem("budget:months", JSON.stringify(envelopes));
    localStorage.setItem("budget:income", income);
}


// LOAD DATA

function loadData() {

    try {
        envelopes = JSON.parse(
            localStorage.getItem("budget:months") || "[]"
        );

        income = Number(
            localStorage.getItem("budget:income") || 0
        );

        if (!Array.isArray(envelopes)) {
            envelopes = [];
        }

        // Convert values into numbers
        envelopes = envelopes.map(function (item) {
            return {
                id: item.id || Date.now().toString(),
                name: item.name || "Category",
                planned: Number(item.planned) || 0,
                spent: Number(item.spent) || 0,
                carryOver: Boolean(item.carryOver),
                spends: Array.isArray(item.spends) ? item.spends : []
            };
        });

    } catch (error) {
        envelopes = [];
        income = 0;
    }

    document.getElementById("income").value = income;

    displayEnvelopes();
    updateSummary();
}


// CREATE MONTHLY BUDGET

function createBudget() {

    income = Number(document.getElementById("income").value);

    if (!Number.isFinite(income) || income <= 0) {
        alert("Please enter a valid monthly income!");
        return;
    }

    saveData();
    updateSummary();

    alert("Budget Created Successfully!");
}


// AUTOMATIC 50/30/20 SPLIT

function autoSplit() {

    income = Number(document.getElementById("income").value);

    if (!Number.isFinite(income) || income <= 0) {
        alert("Enter your income first!");
        return;
    }

    let needs = Math.round(income * 50 / 100);
    let wants = Math.round(income * 30 / 100);
    let savings = income - needs - wants;

    envelopes = [
        {
            id: "needs",
            name: "Needs",
            planned: needs,
            spent: 0,
            carryOver: false,
            spends: []
        },

        {
            id: "wants",
            name: "Wants",
            planned: wants,
            spent: 0,
            carryOver: false,
            spends: []
        },

        {
            id: "savings",
            name: "Savings",
            planned: savings,
            spent: 0,
            carryOver: false,
            spends: []
        }
    ];

    saveData();
    displayEnvelopes();
    updateSummary();

    alert("50/30/20 Budget Split Created!");
}


// ADD NEW ENVELOPE

function addEnvelope() {

    let name = document.getElementById("category").value.trim();

    let amount = Number(document.getElementById("amount").value);

    if (name === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter category name and valid amount!");
        return;
    }

    envelopes.push({
        id: Date.now().toString(),
        name: name,
        planned: amount,
        spent: 0,
        carryOver: false,
        spends: []
    });

    document.getElementById("category").value = "";
    document.getElementById("amount").value = "";

    saveData();
    displayEnvelopes();
    updateSummary();
}


// ADD EXPENSE

function addExpense(index) {

    if (!envelopes[index]) {
        alert("Envelope not found!");
        return;
    }

    let expense = Number(prompt("Enter expense amount:"));

    if (!Number.isFinite(expense) || expense <= 0) {
        alert("Enter a valid expense amount!");
        return;
    }

    envelopes[index].spent += expense;

    envelopes[index].spends.push({
        amount: expense,
        date: new Date().toISOString().slice(0, 10),
        note: "Expense"
    });

    saveData();
    displayEnvelopes();
    updateSummary();
}


// DISPLAY ENVELOPES

function displayEnvelopes() {

    let output = "";

    envelopes.forEach(function (item, index) {

        let percentage = item.planned > 0
            ? Math.round((item.spent / item.planned) * 100)
            : 0;

        let status = "green";
        let message = "Safe";

        if (percentage > 100) {
            status = "red";
            message = "Exceeded Budget";
        }
        else if (percentage >= 80) {
            status = "yellow";
            message = "Close to Limit";
        }

        let width = Math.min(100, percentage);

        let remaining = item.planned - item.spent;

        output += `
            <div class="envelope">

                <h3>${escapeHTML(item.name)}</h3>

                <p>Planned Amount: ₹${item.planned.toFixed(2)}</p>

                <p>Spent Amount: ₹${item.spent.toFixed(2)}</p>

                <p>Remaining Amount: ₹${remaining.toFixed(2)}</p>

                <div class="progress">
                    <div class="progress-bar ${status}"
                    style="width: ${width}%"></div>
                </div>

                <p>${message} - ${percentage}%</p>

                <button onclick="addExpense(${index})">
                    Add Expense
                </button>

                <button onclick="editEnvelope(${index})">
                    Edit
                </button>

                <button onclick="deleteEnvelope(${index})">
                    Delete
                </button>

            </div>
        `;
    });

    document.getElementById("envelopes").innerHTML =
        output || "<p>No envelopes added yet.</p>";
}


// EDIT ENVELOPE

function editEnvelope(index) {

    if (!envelopes[index]) {
        return;
    }

    let newName = prompt(
        "Enter new category name:",
        envelopes[index].name
    );

    if (newName === null || newName.trim() === "") {
        return;
    }

    let newAmount = Number(prompt(
        "Enter new planned amount:",
        envelopes[index].planned
    ));

    if (!Number.isFinite(newAmount) || newAmount <= 0) {
        alert("Enter a valid amount!");
        return;
    }

    envelopes[index].name = newName.trim();
    envelopes[index].planned = newAmount;

    saveData();
    displayEnvelopes();
    updateSummary();
}


// DELETE ENVELOPE

function deleteEnvelope(index) {

    if (!envelopes[index]) {
        return;
    }

    let confirmDelete = confirm(
        "Are you sure you want to delete this envelope?"
    );

    if (confirmDelete) {

        envelopes.splice(index, 1);

        saveData();
        displayEnvelopes();
        updateSummary();
    }
}


// UPDATE SUMMARY

function updateSummary() {

    let totalPlanned = 0;
    let totalSpent = 0;

    envelopes.forEach(function (item) {

        totalPlanned += Number(item.planned) || 0;
        totalSpent += Number(item.spent) || 0;

    });

    let remaining = income - totalSpent;

    let days = new Date(
        new Date().getFullYear(),
        new Date().getMonth() + 1,
        0
    ).getDate();

    let today = new Date().getDate();

    let daysLeft = days - today + 1;

    let dailySpend = remaining > 0 && daysLeft > 0
        ? remaining / daysLeft
        : 0;

    document.getElementById("planned").innerText =
        "₹" + totalPlanned.toFixed(2);

    document.getElementById("spent").innerText =
        "₹" + totalSpent.toFixed(2);

    document.getElementById("remaining").innerText =
        "₹" + remaining.toFixed(2);

    document.getElementById("daily").innerText =
        "₹" + dailySpend.toFixed(2);

    let history = document.getElementById("history");

    if (history) {
        history.innerHTML = `
            <p>Total Planned: ₹${totalPlanned.toFixed(2)}</p>
            <p>Total Spent: ₹${totalSpent.toFixed(2)}</p>
            <p>Total Remaining: ₹${remaining.toFixed(2)}</p>
            <p>Days Left: ${daysLeft}</p>
        `;
    }
}


// PREVENT HTML INJECTION

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, function (char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


// LOAD WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", function () {
    loadData();
});