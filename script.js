const form = document.getElementById("transactionForm");

const typeInput = document.getElementById("type");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const filter = document.getElementById("filter");
const submitBtn = document.getElementById("submitBtn");

let transactions =
    JSON.parse(localStorage.getItem("transactions")) || [];

let editId = null;


/* Set today's date */

dateInput.value = new Date().toISOString().split("T")[0];


/* Save transactions */

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


/* Add / Edit Transaction */

form.addEventListener("submit", function (e) {

    e.preventDefault();

    const transaction = {
        id: editId || Date.now(),
        type: typeInput.value,
        description: descriptionInput.value,
        amount: Number(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value
    };

    if (editId) {

        transactions = transactions.map(item =>
            item.id === editId ? transaction : item
        );

        editId = null;
        submitBtn.textContent = "Add Transaction";

    } else {

        transactions.push(transaction);

    }

    saveTransactions();

    form.reset();

    dateInput.value =
        new Date().toISOString().split("T")[0];

    displayTransactions();

    updateSummary();
});


/* Display Transactions */

function displayTransactions() {

    const selectedCategory = filter.value;

    let filteredTransactions = transactions;

    if (selectedCategory !== "all") {

        filteredTransactions =
            transactions.filter(
                transaction =>
                    transaction.category === selectedCategory
            );
    }

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML =
            `<div class="empty">
                No transactions found.
            </div>`;

        return;
    }

    filteredTransactions
        .slice()
        .reverse()
        .forEach(transaction => {

            const div = document.createElement("div");

            div.className = "transaction";

            const sign =
                transaction.type === "income"
                    ? "+"
                    : "-";

            div.innerHTML = `

                <div class="transaction-info">

                    <h3>
                        ${transaction.description}
                    </h3>

                    <p>
                        ${transaction.category}
                        •
                        ${transaction.date}
                    </p>

                </div>

                <div class="transaction-right">

                    <div class="amount ${transaction.type}">
                        ${sign} ₹${transaction.amount.toFixed(2)}
                    </div>

                    <div class="actions">

                        <button
                            class="edit-btn"
                            onclick="editTransaction(${transaction.id})">
                            Edit
                        </button>

                        <button
                            class="delete-btn"
                            onclick="deleteTransaction(${transaction.id})">
                            Delete
                        </button>

                    </div>

                </div>
            `;

            transactionList.appendChild(div);
        });
}


/* Update Summary */

function updateSummary() {

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {

            income += transaction.amount;

        } else {

            expense += transaction.amount;

        }

    });

    const currentBalance = income - expense;

    totalIncome.textContent =
        `₹${income.toFixed(2)}`;

    totalExpense.textContent =
        `₹${expense.toFixed(2)}`;

    balance.textContent =
        `₹${currentBalance.toFixed(2)}`;
}


/* Edit Transaction */

function editTransaction(id) {

    const transaction =
        transactions.find(item => item.id === id);

    if (!transaction) return;

    typeInput.value = transaction.type;
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    editId = id;

    submitBtn.textContent = "Update Transaction";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* Delete Transaction */

function deleteTransaction(id) {

    const confirmDelete =
        confirm("Are you sure you want to delete this transaction?");

    if (!confirmDelete) return;

    transactions =
        transactions.filter(item => item.id !== id);

    saveTransactions();

    displayTransactions();

    updateSummary();
}


/* Category Filter */

filter.addEventListener("change", function () {

    displayTransactions();

});


/* Initial Display */

displayTransactions();

updateSummary();