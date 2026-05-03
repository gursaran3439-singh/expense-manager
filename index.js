// ── SAME STORAGE KEY (COMMON) ───────────────────────────────
const STORAGE_KEY = 'transactions';

// ── Load Data ───────────────────────────────────────────────
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  { id: 1, description: "Salary",   amount: 5000,  category: "Income", date: "01 Apr 2026", type: "income"  },
  { id: 2, description: "Food",     amount: -500,  category: "Food",   date: "02 Apr 2026", type: "expense" },
  { id: 3, description: "Shopping", amount: -1200, category: "Shopping",date: "03 Apr 2026", type: "expense" }
];

let nextId = transactions.length + 1;

// ── Save ────────────────────────────────────────────────────
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// ── DOM ─────────────────────────────────────────────────────
const inputs    = document.querySelectorAll('input');
const descInput = inputs[0];
const amtInput  = inputs[1];
const addBtn    = document.querySelector('button');
const txList    = document.querySelector('.tx-list');

// ── Format ──────────────────────────────────────────────────
function formatAmount(amount, symbol = '₹') {
  return symbol + Math.abs(amount).toLocaleString('en-IN');
}

// ── Summary ─────────────────────────────────────────────────
function calcSummary(txArray) {
  const income  = txArray.filter(t => t.amount > 0)
                         .reduce((acc, t) => acc + t.amount, 0);

  const expense = txArray.filter(t => t.amount < 0)
                         .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  return { income, expense, balance: income - expense };
}

// ── Update UI ───────────────────────────────────────────────
function updateSummaryBoxes() {
  const { income, expense, balance } = calcSummary(transactions);
  const boxes = document.querySelectorAll('.summary .box p');

  boxes[0].textContent = formatAmount(income);
  boxes[1].textContent = formatAmount(expense);
  boxes[2].textContent = formatAmount(balance);
}

// ── Render ──────────────────────────────────────────────────
function renderTransactions() {
  txList.innerHTML = '';

  transactions.slice(0, 5).forEach((tx, index) => {
    const li = document.createElement('li');
    const isIncome = tx.amount > 0;

    li.className = isIncome ? 'plus' : 'minus';

    const desc = document.createElement('span');
    desc.textContent = tx.description;

    const amt = document.createElement('span');
    amt.className = isIncome ? 'amount-plus' : 'amount-minus';
    amt.textContent = (isIncome ? '+' : '−') + formatAmount(tx.amount);

    const delBtn = document.createElement('button');
    delBtn.textContent = '❌';

    delBtn.onclick = () => {
      transactions.splice(index, 1);
      saveData();
      renderTransactions();
      updateSummaryBoxes();
    };

    li.append(desc, amt, delBtn);
    txList.appendChild(li);
  });
}

// ── Add Transaction ─────────────────────────────────────────
addBtn.addEventListener('click', () => {
  const desc = descInput.value.trim();
  const amount = parseFloat(amtInput.value);

  if (!desc || isNaN(amount) || amount === 0) {
    alert('Enter valid data');
    return;
  }

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  transactions.unshift({
    id: nextId++,
    description: desc,
    amount: amount,
    category: amount > 0 ? "Income" : "General",
    date: today,
    type: amount > 0 ? 'income' : 'expense'
  });

  saveData();
  renderTransactions();
  updateSummaryBoxes();

  descInput.value = '';
  amtInput.value = '';
});

// ── Enter Key ───────────────────────────────────────────────
amtInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click();
});

// ── INIT ────────────────────────────────────────────────────
renderTransactions();
updateSummaryBoxes();

// Save initial if empty
if (!localStorage.getItem(STORAGE_KEY)) {
  saveData();
}