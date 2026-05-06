// ── SHARED STATE & LOGIC ──────────────────────────────────────
const STORAGE_KEY = 'transactions';

// Initial default data if none exists
const defaultTransactions = [
  { id: 1, description: "Salary", amount: 5000, category: "Income", date: "01 Apr 2026", type: "income" },
  { id: 2, description: "Food", amount: -500, category: "Food", date: "02 Apr 2026", type: "expense" },
  { id: 3, description: "Shopping", amount: -1200, category: "Shopping", date: "03 Apr 2026", type: "expense" }
];

// Initialize storage if empty
if (!localStorage.getItem(STORAGE_KEY)) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTransactions));
}

// ── Shared Functions ──────────────────────────────────────────

/**
 * Loads transactions from local storage
 * @returns {Array} Array of transaction objects
 */
function getTransactions() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

/**
 * Saves transactions to local storage
 * @param {Array} transactions Array of transaction objects
 */
function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/**
 * Formats a number as currency
 * @param {number} amount
 * @param {boolean} includeSign Include + or - sign
 * @returns {string} Formatted amount
 */
function formatAmount(amount, includeSign = false) {
  const symbol = '₹';
  const absAmount = Math.abs(amount).toLocaleString('en-IN');
  if (!includeSign) return symbol + absAmount;
  
  return amount > 0 ? '+' + symbol + absAmount : '−' + symbol + absAmount;
}

/**
 * Calculates total income, expense, and balance
 * @param {Array} txArray Array of transactions
 * @returns {Object} { income, expense, balance }
 */
function calculateSummary(txArray) {
  const income = txArray.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
  const expense = txArray.filter(t => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0);
  return { income, expense, balance: income - expense };
}

/**
 * Updates summary boxes across pages if they exist
 */
function updateSharedSummaryBoxes() {
  const txs = getTransactions();
  const { income, expense, balance } = calculateSummary(txs);
  const boxes = document.querySelectorAll('.summary .box p');

  if (boxes.length >= 3) {
    // Check if the page is using the standard 3-box summary
    const labels = Array.from(document.querySelectorAll('.summary .box h3')).map(h => h.textContent.toLowerCase());
    
    if (labels[0].includes('income') && labels[1].includes('expense') && labels[2].includes('balance')) {
      boxes[0].textContent = formatAmount(income);
      boxes[1].textContent = formatAmount(expense);
      
      const balanceStr = formatAmount(balance);
      boxes[2].textContent = balance < 0 ? '−' + balanceStr.substring(1) : balanceStr;
      boxes[2].style.color = balance >= 0 ? '#00ffcc' : '#ff4d4d';
    }
  }
}

/**
 * Get today's date formatted
 * @returns {string} e.g. "05 May 2026"
 */
function getFormattedDate() {
  return new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}
