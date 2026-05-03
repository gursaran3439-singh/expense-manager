// ── DOM Manipulation ──────────────────
const fullnameEl = document.getElementById('fullname');
const emailEl = document.getElementById('email');
const passwordEl = document.getElementById('password');
const confirmEl = document.getElementById('confirm');
const currencyEl = document.getElementById('currency');
const incomeEl = document.getElementById('income');
const submitBtn = document.querySelector('button');

// 🔥 STORAGE KEYS (ADDED)
const USER_KEY = 'expenseManagerUser';
const TRANSACTION_KEY = 'transactions';

// ── Function: Field Validation ────────────
function validateEmail(email) {
  return email.includes('@') && email.includes('.');
}

function validatePassword(pw) {
  return pw.length >= 6;
}

// ── Error Functions ───────────
function showError(inputEl, message) {
  const existing = inputEl.parentElement.querySelector('.field-error');
  if (existing) existing.remove();

  const err = document.createElement('p');
  err.className = 'field-error';
  err.textContent = '⚠️ ' + message;
  err.style.cssText = 'color:#ff4d4d;font-size:12px;margin-top:4px;';
  inputEl.parentElement.appendChild(err);
  inputEl.style.borderColor = '#ff4d4d';
}

function clearError(inputEl) {
  const existing = inputEl.parentElement.querySelector('.field-error');
  if (existing) existing.remove();
  inputEl.style.borderColor = '';
}

// ── Live validation ────────────
fullnameEl.addEventListener('blur', function () {
  fullnameEl.value.trim().length >= 2
    ? clearError(fullnameEl)
    : showError(fullnameEl, 'Name must be at least 2 characters.');
});

emailEl.addEventListener('blur', function () {
  validateEmail(emailEl.value.trim())
    ? clearError(emailEl)
    : showError(emailEl, 'Enter a valid email address.');
});

passwordEl.addEventListener('blur', function () {
  validatePassword(passwordEl.value)
    ? clearError(passwordEl)
    : showError(passwordEl, 'Password must be at least 6 characters.');
});

confirmEl.addEventListener('blur', function () {
  confirmEl.value === passwordEl.value
    ? clearError(confirmEl)
    : showError(confirmEl, 'Passwords do not match.');
});

// ── Password strength ─────────
passwordEl.addEventListener('input', function () {
  let strength = 'Weak 🔴';
  const len = passwordEl.value.length;

  if (len === 0) strength = '';
  else if (len >= 10) strength = 'Strong 🟢';
  else if (len >= 6) strength = 'Medium 🟡';

  let indicator = passwordEl.parentElement.querySelector('.pw-strength');
  if (!indicator) {
    indicator = document.createElement('p');
    indicator.className = 'pw-strength';
    indicator.style.cssText = 'font-size:12px;margin-top:4px;';
    passwordEl.parentElement.appendChild(indicator);
  }

  indicator.textContent = strength ? 'Strength: ' + strength : '';
});

// ── Submit ──────────────
submitBtn.addEventListener('click', function () {

  let valid = true;

  if (fullnameEl.value.trim().length < 2) {
    showError(fullnameEl, 'Name must be at least 2 characters.');
    valid = false;
  } else { clearError(fullnameEl); }

  if (!validateEmail(emailEl.value.trim())) {
    showError(emailEl, 'Enter a valid email address.');
    valid = false;
  } else { clearError(emailEl); }

  if (!validatePassword(passwordEl.value)) {
    showError(passwordEl, 'Password must be at least 6 characters.');
    valid = false;
  } else { clearError(passwordEl); }

  if (confirmEl.value !== passwordEl.value) {
    showError(confirmEl, 'Passwords do not match.');
    valid = false;
  } else { clearError(confirmEl); }

  const incomeVal = incomeEl.value;

  if (incomeVal !== '' && (isNaN(parseFloat(incomeVal)) || parseFloat(incomeVal) < 0)) {
    showError(incomeEl, 'Enter a valid positive income.');
    valid = false;
  } else { clearError(incomeEl); }

  if (!valid) return;

  // ── STORE USER ───────────────
  const { value: name } = fullnameEl;
  const { value: email } = emailEl;
  const { value: currency } = currencyEl;

  const userData = JSON.stringify({
    name,
    email,
    currency,
    income: incomeVal || 0
  });

  localStorage.setItem(USER_KEY, userData);

  // 🔥🔥🔥 IMPORTANT PART (NEW LOGIC)
  // ── ADD INCOME INTO TRANSACTIONS ───────────────

  let transactions = JSON.parse(localStorage.getItem(TRANSACTION_KEY)) || [];

  const incomeAmount = parseFloat(incomeVal) || 0;

  if (incomeAmount > 0) {
    transactions.push({
      title: 'Salary (Signup)',
      amount: incomeAmount,
      type: 'income',
      date: new Date().toLocaleDateString()
    });

    localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transactions));
  }

  // ── SUCCESS UI ───────────────
  submitBtn.textContent = '✅ Account Created!';
  submitBtn.style.background = 'linear-gradient(45deg, #00ffcc, #00c853)';
  submitBtn.disabled = true;

  setTimeout(function () {
    window.location.href = 'index.html';
  }, 1500);
});