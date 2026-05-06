/* ───────────────────────────────────────────
   Popup Logic
─────────────────────────────────────────── */
(function() {
    const today = new Date();
    const shouldShow = today.getDate() === 1; // Only show on 1st of month
    if (!shouldShow) {
        document.getElementById('loanPopup').style.display = 'none';
    }
})();

function closePopup() {
    document.getElementById('loanPopup').style.display = 'none';
}

/* ───────────────────────────────────────────
   Calendar Logic & Dynamic Events
─────────────────────────────────────────── */
const today = new Date();
let curYear = today.getFullYear();
let curMonth = today.getMonth();

function key(y, m, d) { 
    return y + '-' + m + '-' + d; 
}

function dateToKey(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return key(d.getFullYear(), d.getMonth(), d.getDate());
}

function getDynamicEvents() {
    const transactions = getTransactions();
    const events = {};

    // Map regular transactions
    transactions.forEach(tx => {
        const k = dateToKey(tx.date);
        if (!k) return;
        
        if (!events[k]) events[k] = [];
        events[k].push({
            type: tx.amount > 0 ? 'income' : 'expense',
            label: `${tx.description} ${formatAmount(tx.amount)}`
        });
    });

    // We can merge static/mock loan events here if we want to show loans
    const mockLoans = [
        { date: key(curYear, curMonth, 5), type: 'loan', label: 'Loan → Raj ₹10,000' },
        { date: key(curYear, curMonth, 10), type: 'repayment', label: 'Priya Due ₹5,000' },
        { date: key(curYear, curMonth, 30), type: 'repayment', label: 'Business Due ₹25,000' }
    ];

    mockLoans.forEach(loan => {
        if (!events[loan.date]) events[loan.date] = [];
        events[loan.date].push({ type: loan.type, label: loan.label });
    });

    return events;
}

const MONTHS = ['January','February','March','April','May','June',
              'July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function renderCalendar() {
    const events = getDynamicEvents();
    document.getElementById('calTitle').textContent = MONTHS[curMonth] + ' ' + curYear;

    const grid = document.getElementById('calGrid');
    grid.innerHTML = '';

    DAYS.forEach(d => {
        const lbl = document.createElement('div');
        lbl.className = 'cal-day-label';
        lbl.textContent = d;
        grid.appendChild(lbl);
    });

    const firstDay = new Date(curYear, curMonth, 1).getDay();
    const daysInMonth = new Date(curYear, curMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-cell empty';
        grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        const k = key(curYear, curMonth, d);
        const evs = events[k] || [];

        const isToday = (d === today.getDate() &&
                       curMonth === today.getMonth() &&
                       curYear === today.getFullYear());

        const hasLoan = evs.some(e => e.type === 'loan');
        const hasRepayment = evs.some(e => e.type === 'repayment');

        cell.className = 'cal-cell animate-fade-in' +
            (isToday ? ' today' : '') +
            (hasLoan ? ' has-loan' : '') +
            (hasRepayment ? ' has-repayment' : '');
            
        cell.style.animationDelay = `${(d % 10) * 0.02}s`; // Micro-stagger

        const dateSpan = document.createElement('span');
        dateSpan.className = 'cal-date';
        dateSpan.textContent = d;
        cell.appendChild(dateSpan);

        evs.forEach(ev => {
            const dot = document.createElement('span');
            dot.className = 'cal-dot dot-' + ev.type;
            cell.appendChild(dot);
        });

        cell.addEventListener('click', () => {
            showDayPanel(d, evs);
            
            // Open the new Add Loan Modal
            const formattedDate = `${String(d).padStart(2, '0')} ${MONTHS[curMonth].substring(0,3)} ${curYear}`;
            document.getElementById('modalLoanDate').value = formattedDate;
            document.getElementById('addLoanPopup').style.display = 'flex';
        });

        grid.appendChild(cell);
    }
}

function showDayPanel(day, evs) {
    const panel = document.getElementById('dayPanel');
    const title = document.getElementById('dayTitle');
    const evArea = document.getElementById('dayEvents');

    title.textContent = '📅 Events on ' + day + ' ' + MONTHS[curMonth] + ' ' + curYear;

    if (evs.length === 0) {
        evArea.innerHTML = '<p class="no-events">No events on this day.</p>';
    } else {
        evArea.innerHTML = '';
        evs.forEach(ev => {
            const div = document.createElement('div');
            div.className = 'day-event animate-fade-in';
            const icons = {loan:'🟡', repayment:'🔴', income:'🟢', expense:'🔵'};
            div.innerHTML = `<span>${icons[ev.type] || '⚪'} ${ev.label}</span>
                             <span style="opacity: 0.5; font-size: 11px; text-transform: uppercase;">${ev.type}</span>`;
            evArea.appendChild(div);
        });
    }

    panel.style.display = 'block';
    panel.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function changeMonth(dir) {
    curMonth += dir;
    if (curMonth > 11) { curMonth = 0; curYear++; }
    if (curMonth < 0)  { curMonth = 11; curYear--; }
    document.getElementById('dayPanel').style.display = 'none';
    renderCalendar();
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    renderCalendar();
});