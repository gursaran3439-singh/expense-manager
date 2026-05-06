// ── DOM ELEMENTS ──────────────────────────────────────────────
const emailEl = document.getElementById('email');
const passwordEl = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');

const USER_KEY = 'expenseManagerUser';

// ── ERROR HANDLING ────────────────────────────────────────────
function showError(inputEl, message) {
  const existing = inputEl.parentElement.querySelector('.field-error');
  if (existing) existing.remove();

  const err = document.createElement('p');
  err.className = 'field-error animate-fade-in';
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

// ── SUBMIT LOGIC ──────────────────────────────────────────────
loginBtn.addEventListener('click', () => {
  let valid = true;

  if (!emailEl.value.trim()) {
    showError(emailEl, 'Email is required.');
    valid = false;
  } else {
    clearError(emailEl);
  }

  if (!passwordEl.value) {
    showError(passwordEl, 'Password is required.');
    valid = false;
  } else {
    clearError(passwordEl);
  }

  if (!valid) return;

  // Simulate authentication success
  const userData = JSON.parse(localStorage.getItem(USER_KEY));

  if (userData && userData.email === emailEl.value.trim()) {
    // Basic verification - assuming any password works for the demo if user exists
    loginSuccess();
  } else if (!userData) {
    showError(emailEl, 'No account found. Please sign up first.');
  } else {
    showError(emailEl, 'Invalid email or password.');
  }
});

function loginSuccess() {
  loginBtn.textContent = '✅ Logged In!';
  loginBtn.style.background = 'linear-gradient(45deg, #00ffcc, #00c853)';
  loginBtn.disabled = true;

  setTimeout(() => {
    window.location.href = 'transactions.html';
  }, 1000);
}
