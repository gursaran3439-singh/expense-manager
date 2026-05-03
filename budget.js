// ── CONNECT WITH INDEX PAGE DATA ─────────────────────────────
const STORAGE_KEY = 'transactions';
const CATEGORY_KEY = 'categoryBudgets';
const GOAL_KEY = 'savingsGoal';

// Load transactions from same storage
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// ── CALCULATE REAL VALUES FROM TRANSACTIONS ─────────────────
function calculateFromTransactions() {
  let income = 0;
  let expense = 0;

  transactions.forEach(tx => {
    if (tx.amount > 0) income += tx.amount;
    else expense += Math.abs(tx.amount);
  });

  return {
    income,
    expense,
    balance: income - expense
  };
}

// ── Variables (UPDATED dynamically now) ──────────────────────
let { income, expense, balance } = calculateFromTransactions();

let TOTAL_SPENT = expense;
let monthlyBudget = income;

// ✅ REMOVE dummy → now load from storage
let categories = JSON.parse(localStorage.getItem(CATEGORY_KEY)) || [];
let savingsGoal = JSON.parse(localStorage.getItem(GOAL_KEY)) || null;

// ── DOM ─────────────────────────────────────────────────────
const allInputs  = document.querySelectorAll('input');
const allButtons = document.querySelectorAll('button');

// ── UPDATE DATA EVERY TIME ───────────────────────────────────
function refreshData() {
  transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  const data = calculateFromTransactions();

  income  = data.income;
  expense = data.expense;
  balance = data.balance;

  TOTAL_SPENT = expense;
  monthlyBudget = income;
}

// ── CATEGORY RENDER ─────────────────────────────────────────
function renderCategories() {
  const budgetList = document.querySelector('.budget-list');
  budgetList.innerHTML = '';

  if (categories.length === 0) {
    budgetList.innerHTML = '<p style="color:rgba(255,255,255,0.4);">No category added yet.</p>';
    return;
  }

  categories.forEach(cat => {
    const pct = Math.min((cat.spent / cat.limit) * 100, 100);
    const left = cat.limit - cat.spent;

    const item = document.createElement('div');
    item.className = 'budget-item';

    item.innerHTML =
      '<div class="budget-item-header">' +
        '<span>' + cat.name + '</span>' +
        '<span>₹' + cat.spent + ' / ₹' + cat.limit.toLocaleString('en-IN') + '</span>' +
      '</div>' +
      '<div class="progress">' +
        '<div class="progress-bar ' + (pct >= 100 ? 'danger' : '') + '" style="width:' + pct + '%;"></div>' +
      '</div>' +
      '<p style="font-size:12px;margin-top:6px;color:' + (pct >= 100 ? '#ff4d4d' : 'rgba(255,255,255,0.4)') + ';">' +
        (pct >= 100
          ? '⚠️ Over limit by ₹' + Math.abs(left)
          : Math.round(pct) + '% used — ₹' + left.toLocaleString('en-IN') + ' left') +
      '</p>';

    budgetList.appendChild(item);
  });
}

// ── SAVINGS GOAL RENDER ─────────────────────────────────────
function renderGoal() {
  if (!savingsGoal) return;

  const pct = Math.min((savingsGoal.saved / savingsGoal.target) * 100, 100);
  const remaining = savingsGoal.target - savingsGoal.saved;

  const savingsBar  = document.querySelectorAll('.progress-bar')[1];
  const savingsLabel= document.querySelectorAll('.progress-label')[1];
  const savingsPara = savingsBar.closest('.progress').nextElementSibling;

  if (savingsBar) savingsBar.style.width = pct + '%';

  if (savingsLabel) {
    const spans = savingsLabel.querySelectorAll('span');
    spans[0].textContent = 'Saved: ₹' + savingsGoal.saved.toLocaleString('en-IN');
    spans[1].textContent = 'Goal: ₹' + savingsGoal.target.toLocaleString('en-IN');
  }

  if (savingsPara) {
    savingsPara.textContent =
      Math.round(pct) + '% achieved — ₹' + remaining.toLocaleString('en-IN') + ' remaining';
  }
}

// ── Function: update overall progress ────────────────────────
function updateOverallProgress() {
  refreshData();

  const bar      = document.querySelector('.progress-bar.danger');
  const label    = document.querySelector('.progress-label');
  const overPara = document.querySelector('.progress + p');
  const alertDiv = document.querySelector('.alert');

  if (!bar || !label) return;

  const pct    = Math.min((TOTAL_SPENT / monthlyBudget) * 100, 100);
  const overBy = TOTAL_SPENT - monthlyBudget;
  const isOver = overBy > 0;

  bar.style.width = pct + '%';
  bar.style.background = isOver
    ? 'linear-gradient(90deg,#ff4d4d,#ff0000)'
    : 'linear-gradient(90deg,#00ffcc,#00c853)';

  const [usedEl, budgetEl] = label.querySelectorAll('span');
  usedEl.textContent   = 'Used: ₹' + TOTAL_SPENT.toLocaleString('en-IN');
  budgetEl.textContent = 'Budget: ₹' + monthlyBudget.toLocaleString('en-IN');

  if (overPara) {
    overPara.textContent = isOver
      ? '⚠️ Over budget by ₹' + overBy.toLocaleString('en-IN')
      : '✅ ₹' + (monthlyBudget - TOTAL_SPENT).toLocaleString('en-IN') + ' remaining';

    overPara.style.color = isOver ? '#ff4d4d' : '#00ffcc';
  }

  alertDiv.style.display = isOver ? 'block' : 'none';

  if (balance < 0) {
    alert('⚠️ You are going into negative balance!');
  }
}

// ── Summary boxes update ─────────────────────────────────────
function updateSummaryBoxes() {
  refreshData();

  const boxes = document.querySelectorAll('.summary .box p');

  boxes[0].textContent = '₹' + income.toLocaleString('en-IN');
  boxes[1].textContent = '₹' + expense.toLocaleString('en-IN');

  boxes[2].textContent =
    (balance < 0 ? '−₹' : '₹') + Math.abs(balance).toLocaleString('en-IN');

  boxes[2].style.color = balance < 0 ? '#ff4d4d' : '#00ffcc';
}

// ── Save Budget button ───────────────────────────────────────
allButtons[0].addEventListener('click', function() {
  const val = parseFloat(allInputs[0].value);

  if (isNaN(val) || val <= 0) {
    alert('⚠️ Enter a valid budget amount.');
    return;
  }

  monthlyBudget = val;

  updateOverallProgress();
  updateSummaryBoxes();

  allButtons[0].textContent = '✅ Budget Saved!';
  setTimeout(() => {
    allButtons[0].textContent = '💾 Save Budget';
  }, 1500);
});

// ── Add Category ────────────────────────────────────────────
allButtons[1].addEventListener('click', function() {
  const catName = allInputs[1].value.trim();
  const catLimit = parseFloat(allInputs[2].value);

  if (!catName || isNaN(catLimit) || catLimit <= 0) {
    alert('⚠️ Enter valid category.');
    return;
  }

  categories.push({ name: catName, spent: 0, limit: catLimit });

  localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));

  renderCategories();

  allInputs[1].value = '';
  allInputs[2].value = '';
});

// ── Save Goal ───────────────────────────────────────────────
allButtons[2].addEventListener('click', function() {
  const goalName   = allInputs[3].value.trim();
  const goalTarget = parseFloat(allInputs[4].value);
  const goalSaved  = parseFloat(allInputs[5].value);

  if (!goalName || isNaN(goalTarget) || isNaN(goalSaved)) {
    alert('⚠️ Fill all fields.');
    return;
  }

  savingsGoal = {
    name: goalName,
    target: goalTarget,
    saved: goalSaved
  };

  localStorage.setItem(GOAL_KEY, JSON.stringify(savingsGoal));

  renderGoal();
});

// ── INIT ─────────────────────────────────────────────────────
(function init() {
  updateOverallProgress();
  updateSummaryBoxes();
  renderCategories();
  renderGoal();
})();