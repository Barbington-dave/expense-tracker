const STORAGE_KEY = "expense_tracker_transactions";

const form = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const noteInput = document.getElementById("note");

const listEl = document.getElementById("transaction-list");
const balanceEl = document.getElementById("total-balance");
const incomeEl = document.getElementById("total-income");
const expenseEl = document.getElementById("total-expense");

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not read saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCategory(value) {
  const labels = {
    "food": "Food",
    "transport": "Transport",
    "data-airtime": "Data/Airtime",
    "mobile-money": "Mobile Money",
    "rent": "Rent",
    "other": "Other"
  };
  return labels[value] || value;
}

function formatMoney(amount) {
  return amount.toFixed(2);
}

function render() {
  listEl.innerHTML = "";
  transactions.sort((a, b) => b.date.localeCompare(a.date));

  const emptyMessage = document.getElementById("empty-message");
  if (emptyMessage) {
    emptyMessage.hidden = transactions.length > 0;
  }

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((tx) => {
    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }

    const li = document.createElement("li");
    li.className = tx.type;

    const meta = document.createElement("div");
    meta.className = "tx-meta";

    const category = document.createElement("span");
    category.className = "tx-category";
    category.textContent = formatCategory(tx.category);

    const noteDate = document.createElement("span");
    noteDate.className = "tx-note-date";
    noteDate.textContent = tx.note ? `${tx.date} · ${tx.note}` : tx.date;

    meta.appendChild(category);
    meta.appendChild(noteDate);

    const actions = document.createElement("div");
    actions.className = "tx-actions";

    const amount = document.createElement("span");
    amount.className = "tx-amount";
    const sign = tx.type === "income" ? "+" : "-";
    amount.textContent = `${sign}${formatMoney(tx.amount)}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTransaction(tx.id));

    actions.appendChild(amount);
    actions.appendChild(deleteBtn);

    li.appendChild(meta);
    li.appendChild(actions);
    listEl.appendChild(li);
  });

  const balance = totalIncome - totalExpense;
  balanceEl.textContent = formatMoney(balance);
  incomeEl.textContent = formatMoney(totalIncome);
  expenseEl.textContent = formatMoney(totalExpense);
}

function deleteTransaction(id) {
  transactions = transactions.filter((tx) => tx.id !== id);
  saveTransactions();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = parseFloat(amountInput.value);
  if (Number.isNaN(amount) || amount <= 0) {
    return;
  }

  const newTx = {
    id: Date.now(),
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
    note: noteInput.value.trim()
  };

  transactions.unshift(newTx);
  saveTransactions();
  render();
  form.reset();
  setTodayAsDefaultDate(); 
});

function setTodayAsDefaultDate() {
  dateInput.value = new Date().toISOString().split("T")[0];
}

setTodayAsDefaultDate();
render();
