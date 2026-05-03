// ── SAME KEY AS INDEX PAGE ───────────────────────────────────
const STORAGE_KEY = 'transactions';

// ── Load from SAME storage ───────────────────────────────────
let transactions = (function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
})();

let nextId  = transactions.length + 1;
let filter  = 'all';

// ── Save ─────────────────────────────────────────────────────
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// ── Rest of your code EXACT SAME ─────────────────────────────
function calcTotals(txArray) {
  const { income, expense } = txArray.reduce((acc, tx) => {
    if (tx.amount > 0) acc.income  += tx.amount;
    else               acc.expense += Math.abs(tx.amount);
    return acc;
  }, { income: 0, expense: 0 });

  return { income, expense, balance: income - expense };
}

function updateSummary() {
  const { income, expense, balance } = calcTotals(transactions);
  const boxes = document.querySelectorAll('.summary .box p');

  boxes[0].textContent = '₹' + income.toLocaleString('en-IN');
  boxes[1].textContent = '₹' + expense.toLocaleString('en-IN');
  boxes[2].textContent = (balance < 0 ? '−₹' : '₹') + Math.abs(balance).toLocaleString('en-IN');
  boxes[2].style.color = balance >= 0 ? '#00ffcc' : '#ff4d4d';
}

function renderList(txArray) {
  const txList = document.querySelector('.tx-list');
  txList.innerHTML = '';

  if (txArray.length === 0) {
    txList.innerHTML = '<li style="color:rgba(255,255,255,0.4);text-align:center;padding:14px;">No transactions found.</li>';
    return;
  }

  txArray.forEach(function(tx) {
    const { id, description, amount, date, category } = tx;
    const isIncome = amount > 0;

    const li = document.createElement('li');
    li.className = isIncome ? 'plus' : 'minus';
    li.dataset.id = id;

    li.innerHTML =
      '<span><strong>' + description + '</strong>' +
      '<br><small>' + (category || 'General') + ' · ' + (date || 'Today') + '</small></span>' +
      '<span>' +
        '<span class="' + (isIncome ? 'amount-plus' : 'amount-minus') + '">' +
          (isIncome ? '+₹' : '−₹') + Math.abs(amount).toLocaleString('en-IN') +
        '</span>' +
      '</span>';

    txList.appendChild(li);
  });
}

function getFilteredList() {
  const searchTerm = document.getElementById('filterSearch').value.toLowerCase();

  return transactions.filter(function(tx) {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'income' && tx.amount > 0) ||
      (filter === 'expense' && tx.amount < 0);

    const matchesSearch =
      (tx.description || '').toLowerCase().includes(searchTerm) ||
      (tx.category || '').toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
  });
}

function refresh() {
  // 🔥 IMPORTANT: Always reload latest data from storage
  transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  renderList(getFilteredList());
  updateSummary();
}

// ── Event Handling (same) ────────────────────────────────────
const addInputs = document.querySelectorAll('input');
const addBtn    = document.querySelector('button');

addBtn.addEventListener('click', function() {
  const [descEl, amtEl, catEl, dateEl] = addInputs;

  const desc    = descEl.value.trim();
  const amount  = parseFloat(amtEl.value);
  const category = catEl.value.trim() || 'General';
  const date    = dateEl.value.trim() || 'Today';

  if (!desc || isNaN(amount) || amount === 0) {
    alert('⚠️ Please fill valid data.');
    return;
  }

  transactions.unshift({
    id: nextId++,
    description: desc,
    amount: amount,
    category: category,
    date: date,
    type: amount > 0 ? 'income' : 'expense'
  });

  saveToStorage();
  refresh();
});

// Filters
document.getElementById('btnIncome').onclick  = () => { filter = 'income'; refresh(); };
document.getElementById('btnExpense').onclick = () => { filter = 'expense'; refresh(); };
document.getElementById('btnAll').onclick     = () => { filter = 'all'; refresh(); };

document.getElementById('filterSearch').addEventListener('keyup', refresh);

// ── INIT ─────────────────────────────────────────────────────
refresh();