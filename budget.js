// ── STATE & STORAGE KEYS ──────────────────────────────────────
const GOAL_KEY = 'savingsGoal';
const OVERALL_BUDGET_KEY = 'overallBudget';
let savingsGoal = JSON.parse(localStorage.getItem(GOAL_KEY)) || null;
// Overall budget is manually set, defaulting to a specific amount if unset
let storedBudget = localStorage.getItem(OVERALL_BUDGET_KEY);
let overallBudgetLimit = (storedBudget !== null && storedBudget !== "") ? parseFloat(storedBudget) : 10000;

// ── DOM ELEMENTS ──────────────────────────────────────────────
const allInputs  = document.querySelectorAll('input');
const allButtons = document.querySelectorAll('button');

// ── AGGREGATE SPENDING FROM TRANSACTIONS ──────────────────────
function getActualSpending() {
  const transactions = getTransactions();
  let totalExpense = 0;
  const categorySpent = {};

  transactions.forEach(tx => {
    if (tx.amount < 0) {
      const absAmount = Math.abs(tx.amount);
      totalExpense += absAmount;
      
      const cat = tx.category || 'General';
      categorySpent[cat] = (categorySpent[cat] || 0) + absAmount;
    }
  });

  return { totalExpense, categorySpent };
}

// ── UPDATE OVERALL BUDGET PROGRESS ────────────────────────────
function updateOverallProgress() {
  const { totalExpense } = getActualSpending();
  const { income, expense, balance } = calculateSummary(getTransactions());

  // Update Summary Boxes manually here since budget page has custom labels
  const boxes = document.querySelectorAll('.summary .box p');
  if(boxes.length >= 3) {
    boxes[0].textContent = formatAmount(income);
    boxes[1].textContent = formatAmount(expense);
    const rem = overallBudgetLimit - totalExpense;
    boxes[2].textContent = (rem < 0 ? '−' : '') + formatAmount(Math.abs(rem));
    boxes[2].style.color = rem < 0 ? '#ff4d4d' : '#00ffcc';
  }

  const bar      = document.querySelector('.progress-bar'); // first progress bar is overall
  const label    = document.querySelector('.progress-label');
  const overPara = label ? label.nextElementSibling.nextElementSibling : null;
  const alertDiv = document.querySelector('.alert');

  if (!bar || !label) return;

  let pct = 0;
  if (overallBudgetLimit > 0) {
    pct = Math.min((totalExpense / overallBudgetLimit) * 100, 100);
  } else if (totalExpense > 0) {
    pct = 100;
  }
  const overBy = totalExpense - overallBudgetLimit;
  const isOver = overBy > 0 && overallBudgetLimit > 0;

  bar.style.width = pct + '%';
  bar.className = 'progress-bar' + (isOver ? ' danger' : '');
  if (!isOver) {
    bar.style.background = 'linear-gradient(90deg, #00f2fe, #4facfe)';
  } else {
    bar.style.background = '';
  }

  const [usedEl, budgetEl] = label.querySelectorAll('span');
  usedEl.textContent   = 'Used: ' + formatAmount(totalExpense);
  budgetEl.textContent = 'Budget: ' + formatAmount(overallBudgetLimit);

  if (overPara) {
    if (overallBudgetLimit === 0) {
      overPara.textContent = 'ℹ️ No budget set.';
      overPara.style.color = 'rgba(255,255,255,0.7)';
    } else {
      overPara.textContent = isOver
        ? '⚠️ Over budget by ' + formatAmount(overBy)
        : '✅ ' + formatAmount(Math.abs(overBy)) + ' remaining';
      overPara.style.color = isOver ? '#ff4d4d' : '#00ffcc';
    }
  }

  if (alertDiv) {
    alertDiv.style.display = isOver ? 'block' : 'none';
  }
}



// ── SAVINGS GOAL RENDER ───────────────────────────────────────
function renderGoal() {
  if (!savingsGoal) return;

  const pct = Math.min((savingsGoal.saved / savingsGoal.target) * 100, 100);
  const remaining = savingsGoal.target - savingsGoal.saved;

  const savingsBarList = document.querySelectorAll('.progress-bar');
  const savingsBar = savingsBarList[savingsBarList.length - 1]; // Assuming it's the last one
  const savingsLabelList = document.querySelectorAll('.progress-label');
  const savingsLabel = savingsLabelList[savingsLabelList.length - 1];
  const savingsPara = savingsBar ? savingsBar.closest('.progress').nextElementSibling : null;

  if (savingsBar) {
    savingsBar.style.width = pct + '%';
    savingsBar.style.background = 'linear-gradient(90deg,#9c27b0,#ff00cc)';
  }

  if (savingsLabel) {
    const spans = savingsLabel.querySelectorAll('span');
    spans[0].textContent = 'Saved: ' + formatAmount(savingsGoal.saved);
    spans[1].textContent = 'Goal: ' + formatAmount(savingsGoal.target);
  }

  if (savingsPara) {
    savingsPara.textContent = `${Math.round(pct)}% achieved — ${formatAmount(remaining)} remaining`;
  }
}

// ── EVENTS ────────────────────────────────────────────────────

// 1. Save Overall Budget
const saveBudgetBtn = document.getElementById('saveBudgetBtn');
if (saveBudgetBtn) {
  saveBudgetBtn.addEventListener('click', function() {
    const val = parseFloat(allInputs[0].value);
    if (isNaN(val) || val < 0) {
      alert('⚠️ Enter a valid budget amount.');
      return;
    }
    overallBudgetLimit = val;
    localStorage.setItem(OVERALL_BUDGET_KEY, overallBudgetLimit.toString());
    
    updateOverallProgress();
    
    this.textContent = '✅ Saved!';
    this.style.background = 'linear-gradient(45deg, #00ffcc, #00c853)';
    setTimeout(() => {
      this.textContent = '💾 Save Budget';
      this.style.background = '';
    }, 1500);
    allInputs[0].value = '';
  });
}

// 1.5 Delete Overall Budget
const deleteBudgetBtn = document.getElementById('deleteBudgetBtn');
if (deleteBudgetBtn) {
  deleteBudgetBtn.addEventListener('click', function() {
    overallBudgetLimit = 0;
    localStorage.setItem(OVERALL_BUDGET_KEY, "0");
    
    updateOverallProgress();
    
    this.textContent = '✅ Deleted!';
    setTimeout(() => {
      this.textContent = '🗑️ Delete Budget';
    }, 1500);
  });
}

// 2. Save Savings Goal
const saveGoalBtn = document.getElementById('saveGoalBtn');
if (saveGoalBtn) {
  saveGoalBtn.addEventListener('click', function() {
    const goalName   = allInputs[1].value.trim();
    const goalTarget = parseFloat(allInputs[2].value);
    const goalSaved  = parseFloat(allInputs[3].value);

    if (!goalName || isNaN(goalTarget) || isNaN(goalSaved)) {
      alert('⚠️ Fill all fields correctly.');
      return;
    }

    savingsGoal = {
      name: goalName,
      target: goalTarget,
      saved: goalSaved
    };

    localStorage.setItem(GOAL_KEY, JSON.stringify(savingsGoal));
    renderGoal();
    
    this.textContent = '✅ Goal Saved!';
    this.style.background = 'linear-gradient(45deg, #00ffcc, #00c853)';
    setTimeout(() => {
      this.textContent = '💾 Save Goal';
      this.style.background = '';
    }, 1500);
  });
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateOverallProgress();
  renderGoal();
  
  if (savingsGoal) {
    allInputs[1].value = savingsGoal.name;
    allInputs[2].value = savingsGoal.target;
    allInputs[3].value = savingsGoal.saved;
  }
});