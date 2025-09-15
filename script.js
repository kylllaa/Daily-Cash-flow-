let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Add Row
function addRow(date = '', details = '', amount = 0, service = 0) {
  const tableBody = document.getElementById('tableBody');
  const row = document.createElement('tr');
  row.innerHTML = `
    <td><input type="date" class="date" value="${date}"></td>
    <td><input type="text" value="${details}" placeholder="Details"></td>
    <td><input type="number" class="amount" value="${amount}" min="0"></td>
    <td><input type="number" class="service" value="${service}" min="0"></td>
    <td><input type="number" class="supplier" value="${(amount - service).toFixed(2)}" readonly></td>
    <td><button class="delete-btn" onclick="deleteRow(this)">🗑️</button></td>
  `;
  tableBody.appendChild(row);
  attachEvents(row);
}

// Attach events to update automatically
function attachEvents(row) {
  row.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
      saveTransactions();
      calculateSummary();
    });
  });
}

// Save to localStorage
function saveTransactions() {
  const rows = document.querySelectorAll('#tableBody tr');
  transactions = [];
  rows.forEach(r => {
    transactions.push({
      date: r.querySelector('.date').value,
      details: r.querySelector('input[type="text"]').value,
      amount: parseFloat(r.querySelector('.amount').value) || 0,
      service: parseFloat(r.querySelector('.service').value) || 0
    });
  });
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Calculate Summary
function calculateSummary() {
  const summaryBody = document.getElementById('summaryBody');
  summaryBody.innerHTML = '';
  let dailyTotals = {};
  let grandTotal = 0;

  document.querySelectorAll('#tableBody tr').forEach(row => {
    const date = row.querySelector('.date').value;
    const amount = parseFloat(row.querySelector('.amount').value) || 0;
    const service = parseFloat(row.querySelector('.service').value) || 0;
    row.querySelector('.supplier').value = (amount - service).toFixed(2);

    if (date) {
      dailyTotals[date] = (dailyTotals[date] || 0) + service;
      grandTotal += service;
    }
  });

  for (let date in dailyTotals) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${date}</td><td>₱${dailyTotals[date].toFixed(2)}</td>`;
    summaryBody.appendChild(tr);
  }
  document.getElementById('grandIncome').textContent = `₱${grandTotal.toFixed(2)}`;
}

// Delete Row
function deleteRow(btn) {
  if (confirm("Are you sure you want to delete this row?")) {
    btn.closest('tr').remove();
    saveTransactions();
    calculateSummary();
  }
}

// Download as PDF
function downloadPDF() {
  calculateSummary();
  const element = document.body;
  html2pdf().from(element).save('Daily_Cash_Flow.pdf');
}

// Load saved data on start
if (transactions.length) {
  transactions.forEach(t => addRow(t.date, t.details, t.amount, t.service));
  calculateSummary();
} else {
  addRow();
}
