// ── STATE ─────────────────────────────────────────────────────
let sortedAsc = false;

// ── DOM ELEMENTS ──────────────────────────────────────────────
const chartContainer = document.getElementById('chartContainer');
const breakdownContainer = document.getElementById('breakdownContainer');
const insightBoxes = document.querySelectorAll('.insight-box');

// Helper to get predefined colors and borders for categories
const getCategoryStyle = (category, index) => {
  const styles = [
    { bg: 'linear-gradient(90deg,#2196f3,#00f2fe)', border: '#2196f3' },
    { bg: 'linear-gradient(90deg,#ff00cc,#ff6b6b)', border: '#ff00cc' },
    { bg: 'linear-gradient(90deg,#ffaa00,#ff9800)', border: '#ffaa00' },
    { bg: 'linear-gradient(90deg,#ff9800,#ffd740)', border: '#ff9800' },
    { bg: 'linear-gradient(90deg,#e91e63,#ff5722)', border: '#e91e63' },
    { bg: 'linear-gradient(90deg,#4caf50,#00ffcc)', border: '#4caf50' },
    { bg: 'linear-gradient(90deg,#9c27b0,#e040fb)', border: '#9c27b0' }
  ];
  return styles[index % styles.length];
};

const categoryIcons = {
  "Rent": "🏠", "Shopping": "🛍️", "Electricity": "⚡", 
  "Food": "🍔", "Entertainment": "🎬", "Health": "💊", "Household": "🏠",
  "Salary": "💼", "Fixed Deposit": "🏦", "Farming": "🌾", "Mutual Fund": "📈",
  "General": "📌"
};

// ── CALCULATE DATA ────────────────────────────────────────────
function getInsightsData() {
  const transactions = getTransactions();
  const expenses = transactions.filter(t => t.amount < 0);
  const totalExpense = expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  
  const categoryMap = {};
  
  expenses.forEach(t => {
    const cat = t.category || 'General';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { amount: 0, count: 0 };
    }
    categoryMap[cat].amount += Math.abs(t.amount);
    categoryMap[cat].count += 1;
  });

  const categories = Object.keys(categoryMap).map(cat => ({
    name: cat,
    amount: categoryMap[cat].amount,
    count: categoryMap[cat].count,
    percentage: totalExpense > 0 ? (categoryMap[cat].amount / totalExpense) * 100 : 0
  })).sort((a, b) => b.amount - a.amount); // Sort descending by default

  return { categories, totalExpense, expenses };
}

// ── RENDER CHARTS & BREAKDOWN ─────────────────────────────────
function renderInsights() {
  const { categories, totalExpense, expenses } = getInsightsData();

  // Handle empty state
  if (expenses.length === 0) {
    chartContainer.innerHTML = '<p class="empty-state">No expenses to visualize yet.</p>';
    breakdownContainer.innerHTML = '<p class="empty-state">Add some expenses to see your breakdown.</p>';
    
    insightBoxes[0].querySelector('p').textContent = '-';
    insightBoxes[0].querySelectorAll('p')[1].textContent = '₹0';
    insightBoxes[1].querySelector('p').textContent = '-';
    insightBoxes[1].querySelectorAll('p')[1].textContent = '₹0';
    insightBoxes[2].querySelector('p').textContent = '-';
    insightBoxes[2].querySelectorAll('p')[1].textContent = '0× this month';
    return;
  }

  // 1. TOP HIGHLIGHTS
  const highest = expenses.reduce((a, b) => Math.abs(a.amount) > Math.abs(b.amount) ? a : b);
  const lowest = expenses.reduce((a, b) => Math.abs(a.amount) < Math.abs(b.amount) ? a : b);
  const mostFreqCat = categories.reduce((a, b) => a.count > b.count ? a : b);

  insightBoxes[0].querySelector('p').textContent = highest.category || 'General';
  insightBoxes[0].querySelectorAll('p')[1].textContent = formatAmount(highest.amount);
  
  insightBoxes[1].querySelector('p').textContent = lowest.category || 'General';
  insightBoxes[1].querySelectorAll('p')[1].textContent = formatAmount(lowest.amount);

  insightBoxes[2].querySelector('p').textContent = mostFreqCat.name;
  insightBoxes[2].querySelectorAll('p')[1].textContent = `${mostFreqCat.count}× this month`;

  // 2. CHART BARS & BREAKDOWN CARDS
  chartContainer.innerHTML = '';
  breakdownContainer.innerHTML = '';

  const maxAmount = categories.length > 0 ? categories[0].amount : 1; // Prevent div by zero

  categories.forEach((cat, index) => {
    const style = getCategoryStyle(cat.name, index);
    const icon = categoryIcons[cat.name] || categoryIcons["General"];
    const displayName = `${icon} ${cat.name}`;
    
    // Create Chart Row
    const chartWidth = Math.max((cat.amount / maxAmount) * 100, 2); // Minimum 2% width
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.dataset.val = cat.amount;
    
    row.innerHTML = `
      <span class="chart-label">${displayName}</span>
      <div class="chart-bar-bg">
          <div class="chart-bar-fill" style="width: 0%; background: ${style.bg}; transition: width 1s ease-out;"></div>
      </div>
      <span class="chart-val">${formatAmount(cat.amount)}</span>
    `;
    chartContainer.appendChild(row);

    // Animate Chart Row
    setTimeout(() => {
      row.querySelector('.chart-bar-fill').style.width = `${chartWidth}%`;
    }, 100 + (index * 100));

    // Create Breakdown Card
    const card = document.createElement('div');
    card.className = 'break-box animate-fade-in';
    card.style.border = `1px solid ${style.border}`;
    card.style.animationDelay = `${index * 0.1}s`;
    
    card.innerHTML = `
      <h4>${displayName}</h4>
      <p>${formatAmount(cat.amount)}</p>
      <p style="font-size:12px; color:rgba(255,255,255,0.45); margin-top:4px;">${cat.percentage.toFixed(1)}% of expenses</p>
    `;
    breakdownContainer.appendChild(card);
  });
}

// ── INVESTMENT RECOMMENDATIONS ────────────────────────────────
function updateInvestment() {
  const { balance } = calculateSummary(getTransactions());
  
  let fd = 50, mf = 30, stock = 20;

  if (balance < 2000) {
    fd = 70; mf = 20; stock = 10;
  } else if (balance > 10000) {
    fd = 30; mf = 40; stock = 30;
  }

  const investBoxes = document.querySelectorAll('.invest-box');
  if(investBoxes.length >= 3) {
    investBoxes[0].querySelector('.rate').textContent = fd + '%';
    investBoxes[1].querySelector('.rate').textContent = mf + '%';
    investBoxes[2].querySelector('.rate').textContent = stock + '%';
  }

  const sub = document.querySelector('.investments').previousElementSibling.previousElementSibling;
  if (sub && sub.classList.contains('section-sub')) {
    sub.textContent = `Based on your remaining balance of ${formatAmount(balance)}`;
  }
}

// ── SORTING FEATURE ───────────────────────────────────────────
function addSortButton() {
  const h2 = document.querySelector('h2'); // The first h2 (Spending by category)
  const btn = document.createElement('button');

  btn.id = 'sortBtn';
  btn.textContent = '⬇️ Sort Low → High';
  btn.style.cssText =
    'font-size:12px;padding:6px 14px;margin-left:12px;' +
    'background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.2);' +
    'color:#fff;border-radius:8px;cursor:pointer;vertical-align:middle;';

  btn.addEventListener('click', () => {
    sortedAsc = !sortedAsc;
    btn.textContent = sortedAsc ? '⬆️ Sort High → Low' : '⬇️ Sort Low → High';
    
    const rows = Array.from(document.querySelectorAll('.chart-row'));
    rows.sort((a, b) => {
      const aVal = parseFloat(a.dataset.val);
      const bVal = parseFloat(b.dataset.val);
      return sortedAsc ? aVal - bVal : bVal - aVal;
    });

    rows.forEach(row => chartContainer.appendChild(row));
  });

  h2.appendChild(btn);
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderInsights();
  updateInvestment();
  addSortButton();
});