// ── VARIABLES ─────────────────────────────────────────────────
let filter = 'all';

// ── DOM ELEMENTS ──────────────────────────────────────────────
const txList    = document.querySelector('.tx-list');
const pdfBtn    = document.getElementById('downloadPDF');

const addIncBtn = document.getElementById('addIncBtn');
const addExpBtn = document.getElementById('addExpBtn');
const incDescEl = document.getElementById('incDesc');
const incAmtEl  = document.getElementById('incAmt');
const incCatEl  = document.getElementById('incCat');
const expDescEl = document.getElementById('expDesc');
const expAmtEl  = document.getElementById('expAmt');
const expCatEl  = document.getElementById('expCat');

// ── GET FILTERED LIST ─────────────────────────────────────────
function getFilteredList() {
  const transactions = getTransactions();
  const searchTerm = document.getElementById('filterSearch').value.toLowerCase();

  return transactions.filter(tx => {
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

// ── RENDER LIST ───────────────────────────────────────────────
function renderList() {
  const txArray = getFilteredList();
  txList.innerHTML = '';

  if (txArray.length === 0) {
    txList.innerHTML = '<li style="color:rgba(255,255,255,0.4);text-align:center;padding:14px;">No transactions found.</li>';
    return;
  }

  txArray.forEach((tx, index) => {
    const { id, description, amount, date, category } = tx;
    const isIncome = amount > 0;

    const li = document.createElement('li');
    li.className = isIncome ? 'plus animate-fade-in' : 'minus animate-fade-in';
    li.style.animationDelay = `${(index % 10) * 0.05}s`; // Staggered delay, capped at 10

    li.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
        <span>
          <strong>${description}</strong><br>
          <small style="color:rgba(255,255,255,0.5); font-size:12px;">${category || 'General'} · ${date || 'Today'}</small>
        </span>
        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="${isIncome ? 'amount-plus' : 'amount-minus'}">
            ${formatAmount(amount, true)}
          </span>
          <button class="delete-btn" data-id="${id}" style="background:transparent; border:none; padding:4px; font-size:12px; cursor:pointer;">❌</button>
        </div>
      </div>
    `;

    txList.appendChild(li);
  });

  // Attach delete handlers
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.getAttribute('data-id'));
      const transactions = getTransactions();
      const realIndex = transactions.findIndex(t => t.id === id);
      if (realIndex > -1) {
        transactions.splice(realIndex, 1);
        saveTransactions(transactions);
        refresh();
      }
    });
  });
}

// ── REFRESH UI ────────────────────────────────────────────────
function refresh() {
  renderList();
  updateSharedSummaryBoxes();
}

// ── ADD TRANSACTION ───────────────────────────────────────────
function handleAddTransaction(isIncome) {
  const descEl = isIncome ? incDescEl : expDescEl;
  const amtEl  = isIncome ? incAmtEl : expAmtEl;
  const catEl  = isIncome ? incCatEl : expCatEl;
  
  const desc   = descEl.value.trim();
  let amount   = parseFloat(amtEl.value);
  const category = catEl.value;

  if (!desc || isNaN(amount) || amount <= 0) {
    alert('⚠️ Please enter a valid description and positive amount.');
    return;
  }

  // Ensure amount is negative for expenses
  if (!isIncome) {
    amount = -Math.abs(amount);
  }

  const transactions = getTransactions();

  // Check budget limit for expenses
  if (!isIncome) {
    const OVERALL_BUDGET_KEY = 'overallBudget';
    const overallBudgetLimit = parseFloat(localStorage.getItem(OVERALL_BUDGET_KEY)) || 10000;
    const totalExpenseBefore = transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const newTotalExpense = totalExpenseBefore + Math.abs(amount);

    if (newTotalExpense > overallBudgetLimit) {
      const remainingBudget = overallBudgetLimit - totalExpenseBefore;
      const formattedLimit = formatAmount(overallBudgetLimit);
      const formattedRemaining = formatAmount(remainingBudget < 0 ? 0 : remainingBudget);
      
      const msg = `You have exceeded your monthly limit of <strong>${formattedLimit}</strong>.<br><br>Your remaining budget was only <strong>${formattedRemaining}</strong> before this transaction.`;
      
      const popup = document.getElementById('budgetPopup');
      if (popup) {
        document.getElementById('budgetPopupMessage').innerHTML = msg;
        popup.style.display = 'flex';
      } else {
        alert(`⚠️ Budget Exceeded!\n\nYou have exceeded your monthly limit of ₹${overallBudgetLimit}.\nYour remaining budget was only ₹${remainingBudget < 0 ? 0 : remainingBudget}.`);
      }
    }
  }

  const maxId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) : 0;

  transactions.unshift({
    id: maxId + 1,
    description: desc,
    amount: amount,
    category: category,
    date: getFormattedDate(),
    type: isIncome ? 'income' : 'expense'
  });

  saveTransactions(transactions);
  
  // Clear inputs
  descEl.value = '';
  amtEl.value = '';

  refresh();
}

if (addIncBtn) {
  addIncBtn.addEventListener('click', () => handleAddTransaction(true));
}
if (addExpBtn) {
  addExpBtn.addEventListener('click', () => handleAddTransaction(false));
}

// ── FILTERS ───────────────────────────────────────────────────
function setFilterButtonActive(activeId) {
  ['btnIncome', 'btnExpense', 'btnAll'].forEach(id => {
    const btn = document.getElementById(id);
    if (id === activeId) {
      btn.style.background = 'rgba(255,255,255,0.15)';
      btn.style.boxShadow = '0 0 10px rgba(255,255,255,0.1)';
    } else {
      btn.style.background = '';
      btn.style.boxShadow = '';
    }
  });
}

document.getElementById('btnIncome').onclick  = () => { filter = 'income'; setFilterButtonActive('btnIncome'); refresh(); };
document.getElementById('btnExpense').onclick = () => { filter = 'expense'; setFilterButtonActive('btnExpense'); refresh(); };
document.getElementById('btnAll').onclick     = () => { filter = 'all'; setFilterButtonActive('btnAll'); refresh(); };

document.getElementById('filterSearch').addEventListener('keyup', refresh);

// ── PDF DOWNLOAD LOGIC ────────────────────────────────────────
pdfBtn.addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  if (!jsPDF) {
    alert("PDF library is still loading. Please try again in a moment.");
    return;
  }

  const doc = new jsPDF();
  const transactions = getTransactions();

  doc.setFontSize(20);
  doc.text("Expense Manager - Transaction Report", 14, 22);
  
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

  let y = 45;
  
  // Headers
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text("Date", 14, y);
  doc.text("Description", 50, y);
  doc.text("Category", 120, y);
  doc.text("Amount", 170, y);
  
  y += 5;
  doc.setLineWidth(0.5);
  doc.line(14, y, 195, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  
  transactions.forEach((tx, i) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    
    doc.setTextColor(0);
    doc.text(tx.date || "-", 14, y);
    doc.text(tx.description || "-", 50, y);
    doc.text(tx.category || "-", 120, y);
    
    if (tx.amount > 0) {
      doc.setTextColor(0, 150, 0); // Green
      doc.text(`+${tx.amount}`, 170, y);
    } else {
      doc.setTextColor(200, 0, 0); // Red
      doc.text(`${tx.amount}`, 170, y);
    }
    
    y += 8;
  });

  doc.save("transactions-report.pdf");
});

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setFilterButtonActive('btnAll');
  refresh();
});