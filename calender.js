/* ───────────────────────────────────────────
   Popup: show only on 1st of the month
─────────────────────────────────────────── */
(function() {
    var today = new Date();
    var shouldShow = today.getDate() === 1 || true;
    if (!shouldShow) {
        document.getElementById('loanPopup').style.display = 'none';
    }
})();

function closePopup() {
    document.getElementById('loanPopup').style.display = 'none';
}

/* ───────────────────────────────────────────
   🆕 FD STORAGE (ADDED)
─────────────────────────────────────────── */
const FD_KEY = 'fd_investments';
var fdList = JSON.parse(localStorage.getItem(FD_KEY)) || [];

/* ───────────────────────────────────────────
   Calendar Logic
─────────────────────────────────────────── */
var today      = new Date();
var curYear    = today.getFullYear();
var curMonth   = today.getMonth();

// Sample events
var events = {
    [key(curYear, curMonth, 1)]:  [{type:'income',    label:'Salary ₹9,500'}],
    [key(curYear, curMonth, 5)]:  [{type:'loan',      label:'Loan → Raj ₹10,000'}],
    [key(curYear, curMonth, 10)]: [{type:'repayment', label:'Priya Due ₹5,000'}],
    [key(curYear, curMonth, 15)]: [{type:'repayment', label:'Raj Due ₹10,000'}, {type:'expense', label:'Rent ₹8,000'}],
    [key(curYear, curMonth, 20)]: [{type:'expense',   label:'Electricity ₹650'}],
    [key(curYear, curMonth, 25)]: [{type:'loan',      label:'Business Loan ₹25,000'}],
    [key(curYear, curMonth, 30)]: [{type:'repayment', label:'Business Due ₹25,000'}]
};

function key(y, m, d) { return y + '-' + m + '-' + d; }

/* ───────────────────────────────────────────
   🆕 FD DATE HELPER (ADDED)
─────────────────────────────────────────── */
function dateToKey(dateStr) {
    var d = new Date(dateStr);
    return key(d.getFullYear(), d.getMonth(), d.getDate());
}

/* ───────────────────────────────────────────
   🆕 ADD FD EVENTS INTO CALENDAR (ADDED)
─────────────────────────────────────────── */
fdList.forEach(function(fd) {

    // Maturity event
    var maturityKey = dateToKey(fd.maturity);
    if (!events[maturityKey]) events[maturityKey] = [];

    events[maturityKey].push({
        type: 'income',
        label: '💰 FD Maturity ₹' + fd.amount
    });

    // 2 DAYS BEFORE ALERT EVENT
    var maturityDate = new Date(fd.maturity);
    maturityDate.setDate(maturityDate.getDate() - 2);

    var alertKey = key(
        maturityDate.getFullYear(),
        maturityDate.getMonth(),
        maturityDate.getDate()
    );

    if (!events[alertKey]) events[alertKey] = [];

    events[alertKey].push({
        type: 'repayment',
        label: '⚠️ FD in 2 days ₹' + fd.amount
    });
});

/* ───────────────────────────────────────────
   🆕 REAL POPUP ALERT (ADDED)
─────────────────────────────────────────── */
(function checkFDAlert() {
    var today = new Date();

    fdList.forEach(function(fd) {
        var maturity = new Date(fd.maturity);

        var diffTime = maturity - today;
        var diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 2) {
            alert('⚠️ FD Maturity Coming!\n\nAmount: ₹' + fd.amount +
                  '\nDate: ' + fd.maturity);
        }
    });
})();

var MONTHS = ['January','February','March','April','May','June',
              'July','August','September','October','November','December'];
var DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function renderCalendar() {
    document.getElementById('calTitle').textContent = MONTHS[curMonth] + ' ' + curYear;

    var grid  = document.getElementById('calGrid');
    grid.innerHTML = '';

    DAYS.forEach(function(d) {
        var lbl = document.createElement('div');
        lbl.className = 'cal-day-label';
        lbl.textContent = d;
        grid.appendChild(lbl);
    });

    var firstDay = new Date(curYear, curMonth, 1).getDay();
    var daysInMonth = new Date(curYear, curMonth + 1, 0).getDate();

    for (var i = 0; i < firstDay; i++) {
        var empty = document.createElement('div');
        empty.className = 'cal-cell empty';
        grid.appendChild(empty);
    }

    for (var d = 1; d <= daysInMonth; d++) {
        (function(day) {
            var cell = document.createElement('div');
            var k    = key(curYear, curMonth, day);
            var evs  = events[k] || [];

            var isToday = (day === today.getDate() &&
                           curMonth === today.getMonth() &&
                           curYear  === today.getFullYear());

            var hasLoan      = evs.some(function(e){ return e.type === 'loan'; });
            var hasRepayment = evs.some(function(e){ return e.type === 'repayment'; });

            cell.className = 'cal-cell' +
                (isToday      ? ' today'         : '') +
                (hasLoan      ? ' has-loan'       : '') +
                (hasRepayment ? ' has-repayment'  : '');

            var dateSpan = document.createElement('span');
            dateSpan.className   = 'cal-date';
            dateSpan.textContent = day;
            cell.appendChild(dateSpan);

            evs.forEach(function(ev) {
                var dot = document.createElement('span');
                dot.className = 'cal-dot dot-' + ev.type;
                cell.appendChild(dot);
            });

            cell.addEventListener('click', function() {
                showDayPanel(day, evs);
            });

            grid.appendChild(cell);
        })(d);
    }
}

function showDayPanel(day, evs) {
    var panel  = document.getElementById('dayPanel');
    var title  = document.getElementById('dayTitle');
    var evArea = document.getElementById('dayEvents');

    title.textContent = '📅 Events on ' + day + ' ' + MONTHS[curMonth] + ' ' + curYear;

    if (evs.length === 0) {
        evArea.innerHTML = '<p class="no-events">No events on this day.</p>';
    } else {
        evArea.innerHTML = '';
        evs.forEach(function(ev) {
            var div = document.createElement('div');
            div.className = 'day-event';
            var icons = {loan:'🟡', repayment:'🔴', income:'🟢', expense:'🔵'};
            div.innerHTML = '<span>' + (icons[ev.type] || '⚪') + ' ' + ev.label + '</span>' +
                            '<span>' + ev.type + '</span>';
            evArea.appendChild(div);
        });
    }

    panel.style.display = 'block';
    panel.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function changeMonth(dir) {
    curMonth += dir;
    if (curMonth > 11) { curMonth = 0;  curYear++; }
    if (curMonth < 0)  { curMonth = 11; curYear--; }
    document.getElementById('dayPanel').style.display = 'none';
    renderCalendar();
}

// INIT
renderCalendar();