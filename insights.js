// ── SAME STORAGE (SYNC WITH OTHER PAGES) ─────────────────────
const STORAGE_KEY = 'transactions';
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// ── Variables ────────────────────────────────────────────────
let sortedAsc = false;

// ── DOM ─────────────────────────────────────────────────────
const chartBars = document.querySelectorAll('.chart-bar-fill');

// ── Animate Bars ─────────────────────────────────────────────
function animateBars() {
  chartBars.forEach(function(bar) {
    const targetWidth = bar.style.width;
    bar.style.width = '0%';
    bar.style.transition = 'width 0s';

    setTimeout(function() {
      bar.style.transition = 'width 1s ease';
      bar.style.width = targetWidth;
    }, 100);
  });
}

// ── UPDATE CATEGORY % (KEEP YOUR ₹ VALUES SAME) ──────────────
function updateCategoryBreakdown() {
  const expenseTx = transactions.filter(t => t.amount < 0);

  let totalExpense = expenseTx.reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const boxes = document.querySelectorAll('.break-box');

  boxes.forEach(box => {
    const amountEl = box.querySelector('p');
    const percentEl = box.querySelectorAll('p')[1];

    // ✅ Keep original ₹ value from HTML
    let value = parseInt(amountEl.textContent.replace(/[₹,]/g, '')) || 0;

    let percent = totalExpense
      ? ((value / totalExpense) * 100).toFixed(1)
      : 0;

    percentEl.textContent = percent + '% of expenses';
  });
}

// ── UPDATE INSIGHTS (Highest / Lowest / Frequent) ────────────
function updateInsights() {
  const expenseTx = transactions.filter(t => t.amount < 0);

  if (expenseTx.length === 0) return;

  let highest = expenseTx.reduce((a, b) =>
    Math.abs(a.amount) > Math.abs(b.amount) ? a : b
  );

  let lowest = expenseTx.reduce((a, b) =>
    Math.abs(a.amount) < Math.abs(b.amount) ? a : b
  );

  let freqMap = {};
  expenseTx.forEach(tx => {
    const cat = tx.category || 'General';
    freqMap[cat] = (freqMap[cat] || 0) + 1;
  });

  let mostFreq = Object.keys(freqMap).reduce((a, b) =>
    freqMap[a] > freqMap[b] ? a : b
  );

  const boxes = document.querySelectorAll('.insight-box');

  // Highest
  boxes[0].querySelector('p').textContent = highest.category || 'General';
  boxes[0].querySelectorAll('p')[1].textContent =
    '₹' + Math.abs(highest.amount).toLocaleString('en-IN');

  // Lowest
  boxes[1].querySelector('p').textContent = lowest.category || 'General';
  boxes[1].querySelectorAll('p')[1].textContent =
    '₹' + Math.abs(lowest.amount).toLocaleString('en-IN');

  // Most Frequent
  boxes[2].querySelector('p').textContent = mostFreq;
  boxes[2].querySelectorAll('p')[1].textContent =
    freqMap[mostFreq] + '× used';
}

// ── INVESTMENT (SHOW % NOT ₹) ────────────────────────────────
function updateInvestment() {
  let income = 0, expense = 0;

  transactions.forEach(tx => {
    if (tx.amount > 0) income += tx.amount;
    else expense += Math.abs(tx.amount);
  });

  let balance = income - expense;

  const investBoxes = document.querySelectorAll('.invest-box');

  // 🔥 Smart % allocation
  let fd = 50;
  let mf = 30;
  let stock = 20;

  if (balance < 2000) {
    fd = 70; mf = 20; stock = 10;
  } else if (balance > 10000) {
    fd = 30; mf = 40; stock = 30;
  }

  // ✅ Show %
  investBoxes[0].querySelector('.rate').textContent = fd + '%';
  investBoxes[1].querySelector('.rate').textContent = mf + '%';
  investBoxes[2].querySelector('.rate').textContent = stock + '%';

  // Update balance text
  const sub = document.querySelector('.section-sub');
  if (sub) {
    sub.textContent =
      'Based on your remaining balance of ₹' +
      balance.toLocaleString('en-IN');
  }
}

// ── SORT FUNCTION (UNCHANGED) ─────────────────────────────────
function sortChart() {
  const chartWrap = document.querySelector('.chart-wrap');
  const rows = Array.from(document.querySelectorAll('.chart-row'));

  const sorted = rows.sort(function(a, b) {
    const aVal = parseInt(a.querySelector('.chart-val').textContent.replace(/[₹,]/g, ''), 10);
    const bVal = parseInt(b.querySelector('.chart-val').textContent.replace(/[₹,]/g, ''), 10);
    return sortedAsc ? aVal - bVal : bVal - aVal;
  });

  sortedAsc = !sortedAsc;

  sorted.forEach(row => chartWrap.appendChild(row));

  const sortBtn = document.getElementById('sortBtn');
  if (sortBtn) {
    sortBtn.textContent = sortedAsc
      ? '⬆️ Sort High → Low'
      : '⬇️ Sort Low → High';
  }
}

// ── ADD SORT BUTTON (UNCHANGED) ──────────────────────────────
(function addSortButton() {
  const h2 = document.querySelector('h2');
  const btn = document.createElement('button');

  btn.id = 'sortBtn';
  btn.textContent = '⬇️ Sort Low → High';
  btn.style.cssText =
    'font-size:12px;padding:6px 14px;margin-left:12px;' +
    'background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.2);' +
    'color:#fff;border-radius:8px;cursor:pointer;vertical-align:middle;';

  btn.addEventListener('click', sortChart);
  h2.appendChild(btn);
})();

// ── HOVER EFFECTS (UNCHANGED) ────────────────────────────────
document.querySelectorAll('.chart-row').forEach(function(row) {
  row.addEventListener('mouseover', function() {
    row.style.background = 'rgba(255,255,255,0.05)';
    row.style.borderRadius = '8px';
  });

  row.addEventListener('mouseout', function() {
    row.style.background = '';
  });
});

// ── INIT ─────────────────────────────────────────────────────
(function init() {
  animateBars();
  updateCategoryBreakdown();
  updateInsights();
  updateInvestment();
})();