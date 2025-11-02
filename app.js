// Application State
const AppState = {
    currentUser: null,
    transactions: [],
    categories: [],
    budgets: [],
    goals: [],
    notifications: [],
    theme: 'light'
};

// Initialize default categories
const defaultCategories = [
    { id: 'food', name: 'Food', icon: 'fa-utensils', color: '#e74c3c' },
    { id: 'transport', name: 'Transportation', icon: 'fa-car', color: '#3498db' },
    { id: 'entertainment', name: 'Entertainment', icon: 'fa-film', color: '#9b59b6' },
    { id: 'shopping', name: 'Shopping', icon: 'fa-shopping-bag', color: '#e67e22' },
    { id: 'bills', name: 'Bills', icon: 'fa-file-invoice-dollar', color: '#95a5a6' },
    { id: 'salary', name: 'Salary', icon: 'fa-money-bill-wave', color: '#2ecc71' },
    { id: 'investment', name: 'Investment', icon: 'fa-chart-line', color: '#16a085' },
    { id: 'other', name: 'Other', icon: 'fa-ellipsis-h', color: '#34495e' }
];

// Charts
let categoryChart, incomeExpenseChart, trendChart, reportChart, forecastChart;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    initializeEventListeners();
    checkDailyReminder();
    initializeMobileMenu();
});

// Initialize Mobile Menu
function initializeMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    
    // Show menu toggle on mobile
    if (window.innerWidth <= 768) {
        menuToggle.style.display = 'flex';
    }
    
    // Toggle sidebar on mobile
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('active');
        document.body.classList.toggle('sidebar-open');
    });
    
    // Close sidebar when clicking nav item on mobile
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
                document.body.classList.remove('sidebar-open');
            }
        });
    });
    
    // Close sidebar when clicking backdrop on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && document.body.classList.contains('sidebar-open')) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
                document.body.classList.remove('sidebar-open');
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            menuToggle.style.display = 'flex';
        } else {
            menuToggle.style.display = 'none';
            sidebar.classList.remove('active');
            document.body.classList.remove('sidebar-open');
        }
    });
}

// Load data from storage
function loadFromStorage() {
    const stored = localStorage.getItem('financeAppData');
    if (stored) {
        const data = JSON.parse(stored);
        AppState.transactions = data.transactions || [];
        AppState.categories = data.categories || defaultCategories;
        AppState.budgets = data.budgets || [];
        AppState.goals = data.goals || [];
        AppState.notifications = data.notifications || [];
        AppState.theme = data.theme || 'light';
        document.body.setAttribute('data-theme', AppState.theme);
    } else {
        AppState.categories = [...defaultCategories];
    }
}

// Save to storage
function saveToStorage() {
    const data = {
        transactions: AppState.transactions,
        categories: AppState.categories,
        budgets: AppState.budgets,
        goals: AppState.goals,
        notifications: AppState.notifications,
        theme: AppState.theme
    };
    localStorage.setItem('financeAppData', JSON.stringify(data));
}

// Event Listeners
function initializeEventListeners() {
    // Login
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            switchSection(section);
        });
    });
    
    // Transactions
    document.getElementById('addTransactionBtn').addEventListener('click', () => openModal('transactionModal'));
    document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
    document.getElementById('exportBtn').addEventListener('click', exportToCSV);
    document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', handleImport);
    
    // Search and Filter
    document.getElementById('searchTransactions').addEventListener('input', filterTransactions);
    document.getElementById('applyFilters').addEventListener('click', filterTransactions);
    document.getElementById('clearFilters').addEventListener('click', clearFilters);
    
    // Budget
    document.getElementById('addBudgetBtn').addEventListener('click', () => openModal('budgetModal'));
    document.getElementById('budgetForm').addEventListener('submit', handleBudgetSubmit);
    
    // Goals
    document.getElementById('addGoalBtn').addEventListener('click', () => openModal('goalModal'));
    document.getElementById('goalForm').addEventListener('submit', handleGoalSubmit);
    
    // Settings
    document.getElementById('addCategoryBtn').addEventListener('click', () => openModal('categoryModal'));
    document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
    document.getElementById('syncDataBtn').addEventListener('click', syncToCloud);
    document.getElementById('clearDataBtn').addEventListener('click', clearAllData);
    
    // Chat Assistant
    document.getElementById('sendChatBtn').addEventListener('click', handleChatMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChatMessage();
    });
    document.querySelectorAll('.quick-q').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('chatInput').value = btn.textContent;
            handleChatMessage();
        });
    });
    
    // Notifications
    document.getElementById('notificationBtn').addEventListener('click', toggleNotificationPanel);
    
    // Modal close buttons
    document.querySelectorAll('.close-btn, .cancel-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Report month selector
    const reportMonth = document.getElementById('reportMonth');
    populateMonthSelector(reportMonth);
    reportMonth.addEventListener('change', generateMonthlyReport);
}

// Login Handler
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    if (username === 'demo' && password === 'demo123') {
        AppState.currentUser = { username, id: 'demo' };
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('appScreen').classList.add('active');
        initializeDashboard();
        showNotification('Welcome back!', 'success');
    } else {
        showNotification('Invalid credentials', 'error');
    }
}

// Logout Handler
function handleLogout() {
    AppState.currentUser = null;
    document.getElementById('appScreen').classList.remove('active');
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('loginForm').reset();
}

// Theme Toggle
function toggleTheme() {
    AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', AppState.theme);
    const icon = document.querySelector('#themeToggle i');
    icon.className = AppState.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    saveToStorage();
    
    // Recreate charts with new theme
    if (categoryChart) updateDashboard();
}

// Section Navigation
function switchSection(section) {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    document.getElementById(section).classList.add('active');
    
    switch(section) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'transactions':
            displayTransactions();
            break;
        case 'budget':
            displayBudgets();
            break;
        case 'goals':
            displayGoals();
            break;
        case 'reports':
            generateMonthlyReport();
            break;
        case 'forecast':
            generateForecast();
            break;
        case 'settings':
            displayCategories();
            break;
    }
}

// Initialize Dashboard
function initializeDashboard() {
    updateDashboard();
    displayTransactions();
    displayBudgets();
    displayGoals();
    displayCategories();
    populateCategorySelectors();
    updateMotivationalMessage();
}

// Update Dashboard
function updateDashboard() {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthTransactions = AppState.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expense;
    
    document.getElementById('totalIncome').textContent = formatCurrency(income);
    document.getElementById('totalExpense').textContent = formatCurrency(expense);
    document.getElementById('currentBalance').textContent = formatCurrency(balance);
    
    updateCharts(monthTransactions);
    displayRecentTransactions();
    checkBudgetAlerts();
}

// Update Charts
function updateCharts(transactions) {
    updateCategoryChart(transactions);
    updateIncomeExpenseChart(transactions);
    updateTrendChart();
}

// Category Pie Chart
function updateCategoryChart(transactions) {
    const expensesByCategory = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });
    
    const categories = Object.keys(expensesByCategory);
    const amounts = Object.values(expensesByCategory);
    const colors = categories.map(catId => {
        const cat = AppState.categories.find(c => c.id === catId);
        return cat ? cat.color : '#95a5a6';
    });
    
    const ctx = document.getElementById('categoryChart');
    if (categoryChart) categoryChart.destroy();
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories.map(id => {
                const cat = AppState.categories.find(c => c.id === id);
                return cat ? cat.name : id;
            }),
            datasets: [{
                data: amounts,
                backgroundColor: colors
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// Income vs Expense Bar Chart
function updateIncomeExpenseChart(transactions) {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const ctx = document.getElementById('incomeExpenseChart');
    if (incomeExpenseChart) incomeExpenseChart.destroy();
    
    incomeExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                label: 'Amount (IDR)',
                data: [income, expense],
                backgroundColor: ['#2ecc71', '#e74c3c']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Trend Line Chart
function updateTrendChart() {
    const last7Days = [];
    const expenses = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dayExpense = AppState.transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return t.type === 'expense' && 
                       tDate.toDateString() === date.toDateString();
            })
            .reduce((sum, t) => sum + t.amount, 0);
        
        expenses.push(dayExpense);
    }
    
    const ctx = document.getElementById('trendChart');
    if (trendChart) trendChart.destroy();
    
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Daily Expenses',
                data: expenses,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Display Recent Transactions
function displayRecentTransactions() {
    const recent = [...AppState.transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    const container = document.getElementById('recentTransactionsList');
    container.innerHTML = recent.map(t => createTransactionHTML(t)).join('');
}

// Display All Transactions
function displayTransactions() {
    const container = document.getElementById('transactionsList');
    const sorted = [...AppState.transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sorted.map(t => createTransactionHTML(t, true)).join('');
}

// Create Transaction HTML
function createTransactionHTML(transaction, showActions = false) {
    const category = AppState.categories.find(c => c.id === transaction.category);
    const icon = category ? category.icon : 'fa-circle';
    const color = category ? category.color : '#95a5a6';
    const name = category ? category.name : transaction.category;
    
    return `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-icon" style="background: ${color}22; color: ${color}">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${name}</h4>
                    <p>${new Date(transaction.date).toLocaleDateString('id-ID', { 
                        year: 'numeric', month: 'long', day: 'numeric' 
                    })}</p>
                    ${transaction.notes ? `<p>${transaction.notes}</p>` : ''}
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                <div class="amount">
                    ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
                </div>
                ${showActions ? `
                    <div class="transaction-actions">
                        <button onclick="editTransaction('${transaction.id}')" class="btn btn-secondary">Edit</button>
                        <button onclick="deleteTransaction('${transaction.id}')" class="btn btn-danger">Delete</button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Transaction Handlers
function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('transactionId').value || generateId();
    const transaction = {
        id,
        type: document.getElementById('transactionType').value,
        date: document.getElementById('transactionDate').value,
        category: document.getElementById('transactionCategory').value,
        amount: parseFloat(document.getElementById('transactionAmount').value),
        notes: document.getElementById('transactionNotes').value
    };
    
    const index = AppState.transactions.findIndex(t => t.id === id);
    if (index >= 0) {
        AppState.transactions[index] = transaction;
        showNotification('Transaction updated successfully', 'success');
    } else {
        AppState.transactions.push(transaction);
        showNotification('Transaction added successfully', 'success');
    }
    
    saveToStorage();
    closeAllModals();
    updateDashboard();
    displayTransactions();
    checkBudgetAlerts();
}

function editTransaction(id) {
    const transaction = AppState.transactions.find(t => t.id === id);
    if (!transaction) return;
    
    document.getElementById('transactionModalTitle').textContent = 'Edit Transaction';
    document.getElementById('transactionId').value = transaction.id;
    document.getElementById('transactionType').value = transaction.type;
    document.getElementById('transactionDate').value = transaction.date;
    document.getElementById('transactionCategory').value = transaction.category;
    document.getElementById('transactionAmount').value = transaction.amount;
    document.getElementById('transactionNotes').value = transaction.notes || '';
    
    openModal('transactionModal');
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        AppState.transactions = AppState.transactions.filter(t => t.id !== id);
        saveToStorage();
        showNotification('Transaction deleted', 'success');
        updateDashboard();
        displayTransactions();
    }
}

// Filter Transactions
function filterTransactions() {
    const search = document.getElementById('searchTransactions').value.toLowerCase();
    const type = document.getElementById('filterType').value;
    const category = document.getElementById('filterCategory').value;
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;
    
    let filtered = AppState.transactions.filter(t => {
        const matchSearch = !search || 
            t.notes?.toLowerCase().includes(search) ||
            AppState.categories.find(c => c.id === t.category)?.name.toLowerCase().includes(search);
        
        const matchType = !type || t.type === type;
        const matchCategory = !category || t.category === category;
        const matchDateFrom = !dateFrom || t.date >= dateFrom;
        const matchDateTo = !dateTo || t.date <= dateTo;
        
        return matchSearch && matchType && matchCategory && matchDateFrom && matchDateTo;
    });
    
    const container = document.getElementById('transactionsList');
    const sorted = filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    container.innerHTML = sorted.map(t => createTransactionHTML(t, true)).join('');
}

function clearFilters() {
    document.getElementById('searchTransactions').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    displayTransactions();
}

// Budget Handlers
function displayBudgets() {
    const container = document.getElementById('budgetList');
    if (AppState.budgets.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No budgets set yet</p>';
        return;
    }
    
    container.innerHTML = AppState.budgets.map(budget => {
        const category = AppState.categories.find(c => c.id === budget.category);
        const spent = getMonthlySpending(budget.category);
        const percentage = (spent / budget.limit) * 100;
        const status = percentage >= 100 ? 'danger' : percentage >= 80 ? 'warning' : '';
        
        return `
            <div class="budget-item">
                <div class="budget-header">
                    <h3>${category?.name || budget.category}</h3>
                    <button onclick="deleteBudget('${budget.id}')" class="btn btn-danger">Delete</button>
                </div>
                <div class="budget-progress">
                    <div class="progress-bar">
                        <div class="progress-fill ${status}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                </div>
                <div class="budget-info">
                    <span>Spent: ${formatCurrency(spent)}</span>
                    <span>Limit: ${formatCurrency(budget.limit)}</span>
                </div>
                ${percentage >= 80 ? `<p style="color: var(--${status}); margin-top: 10px;">⚠️ ${percentage >= 100 ? 'Budget exceeded!' : 'Approaching budget limit!'}</p>` : ''}
            </div>
        `;
    }).join('');
}

function handleBudgetSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('budgetId').value || generateId();
    const budget = {
        id,
        category: document.getElementById('budgetCategory').value,
        limit: parseFloat(document.getElementById('budgetLimit').value)
    };
    
    const index = AppState.budgets.findIndex(b => b.id === id);
    if (index >= 0) {
        AppState.budgets[index] = budget;
    } else {
        AppState.budgets.push(budget);
    }
    
    saveToStorage();
    closeAllModals();
    displayBudgets();
    showNotification('Budget saved successfully', 'success');
}

function deleteBudget(id) {
    if (confirm('Delete this budget?')) {
        AppState.budgets = AppState.budgets.filter(b => b.id !== id);
        saveToStorage();
        displayBudgets();
        showNotification('Budget deleted', 'success');
    }
}

function getMonthlySpending(category) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return AppState.transactions
        .filter(t => {
            const date = new Date(t.date);
            return t.type === 'expense' && 
                   t.category === category &&
                   date.getMonth() === currentMonth &&
                   date.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + t.amount, 0);
}

function checkBudgetAlerts() {
    AppState.budgets.forEach(budget => {
        const spent = getMonthlySpending(budget.category);
        const percentage = (spent / budget.limit) * 100;
        const category = AppState.categories.find(c => c.id === budget.category);
        
        if (percentage >= 100) {
            addNotification(
                'Budget Exceeded!',
                `You've exceeded your ${category?.name} budget by ${formatCurrency(spent - budget.limit)}`,
                'danger'
            );
        } else if (percentage >= 80) {
            addNotification(
                'Budget Warning',
                `You've used ${percentage.toFixed(0)}% of your ${category?.name} budget`,
                'warning'
            );
        }
    });
}

// Goal Handlers
function displayGoals() {
    const container = document.getElementById('goalsList');
    if (AppState.goals.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No goals set yet</p>';
        return;
    }
    
    container.innerHTML = AppState.goals.map(goal => {
        const percentage = (goal.current / goal.target) * 100;
        const remaining = goal.target - goal.current;
        
        return `
            <div class="goal-card">
                <div class="goal-header">
                    <h3>${goal.name}</h3>
                    <button onclick="deleteGoal('${goal.id}')" class="btn btn-danger">Delete</button>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <div class="goal-stats">
                        <span>${percentage.toFixed(1)}% Complete</span>
                        <span>${formatCurrency(goal.current)} / ${formatCurrency(goal.target)}</span>
                    </div>
                </div>
                <div style="margin-top: 15px; text-align: center;">
                    <p style="color: #7f8c8d; font-size: 14px;">
                        ${remaining > 0 ? `${formatCurrency(remaining)} remaining` : 'Goal achieved! 🎉'}
                    </p>
                    ${goal.date ? `<p style="color: #7f8c8d; font-size: 13px; margin-top: 5px;">Target: ${new Date(goal.date).toLocaleDateString('id-ID')}</p>` : ''}
                </div>
                <button onclick="updateGoalProgress('${goal.id}')" class="btn btn-secondary" style="width: 100%; margin-top: 15px;">
                    Update Progress
                </button>
            </div>
        `;
    }).join('');
}

function handleGoalSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('goalId').value || generateId();
    const goal = {
        id,
        name: document.getElementById('goalName').value,
        target: parseFloat(document.getElementById('goalTarget').value),
        current: parseFloat(document.getElementById('goalCurrent').value),
        date: document.getElementById('goalDate').value
    };
    
    const index = AppState.goals.findIndex(g => g.id === id);
    if (index >= 0) {
        AppState.goals[index] = goal;
    } else {
        AppState.goals.push(goal);
    }
    
    saveToStorage();
    closeAllModals();
    displayGoals();
    showNotification('Goal saved successfully', 'success');
}

function updateGoalProgress(id) {
    const goal = AppState.goals.find(g => g.id === id);
    if (!goal) return;
    
    const amount = prompt(`Enter new amount for ${goal.name}:`, goal.current);
    if (amount !== null) {
        goal.current = parseFloat(amount);
        saveToStorage();
        displayGoals();
        showNotification('Goal progress updated', 'success');
    }
}

function deleteGoal(id) {
    if (confirm('Delete this goal?')) {
        AppState.goals = AppState.goals.filter(g => g.id !== id);
        saveToStorage();
        displayGoals();
        showNotification('Goal deleted', 'success');
    }
}

// Category Handlers
function displayCategories() {
    const container = document.getElementById('categoriesList');
    container.innerHTML = AppState.categories.map(cat => `
        <div class="category-item">
            <div class="category-info">
                <i class="fas ${cat.icon}" style="color: ${cat.color}"></i>
                <span>${cat.name}</span>
            </div>
            ${!defaultCategories.find(d => d.id === cat.id) ? 
                `<button onclick="deleteCategory('${cat.id}')" class="btn btn-danger">Delete</button>` : 
                '<span style="color: #7f8c8d; font-size: 12px;">Default</span>'
            }
        </div>
    `).join('');
}

function handleCategorySubmit(e) {
    e.preventDefault();
    
    const category = {
        id: generateId(),
        name: document.getElementById('categoryName').value,
        icon: document.getElementById('categoryIcon').value || 'fa-circle',
        color: document.getElementById('categoryColor').value
    };
    
    AppState.categories.push(category);
    saveToStorage();
    closeAllModals();
    displayCategories();
    populateCategorySelectors();
    showNotification('Category added successfully', 'success');
}

function deleteCategory(id) {
    if (confirm('Delete this category? Transactions with this category will not be affected.')) {
        AppState.categories = AppState.categories.filter(c => c.id !== id);
        saveToStorage();
        displayCategories();
        populateCategorySelectors();
        showNotification('Category deleted', 'success');
    }
}

function populateCategorySelectors() {
    const selectors = [
        'transactionCategory',
        'budgetCategory',
        'filterCategory'
    ];
    
    selectors.forEach(selectorId => {
        const select = document.getElementById(selectorId);
        if (!select) return;
        
        const currentValue = select.value;
        select.innerHTML = AppState.categories.map(cat => 
            `<option value="${cat.id}">${cat.name}</option>`
        ).join('');
        
        if (currentValue) select.value = currentValue;
    });
}

// Monthly Report
function populateMonthSelector(select) {
    const months = [];
    const now = new Date();
    
    for (let i = 0; i < 12; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            value: `${date.getFullYear()}-${date.getMonth()}`,
            label: date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })
        });
    }
    
    select.innerHTML = months.map(m => 
        `<option value="${m.value}">${m.label}</option>`
    ).join('');
}

function generateMonthlyReport() {
    const [year, month] = document.getElementById('reportMonth').value.split('-').map(Number);
    
    const monthTransactions = AppState.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === month && date.getFullYear() === year;
    });
    
    const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    
    const expensesByCategory = {};
    monthTransactions.filter(t => t.type === 'expense').forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });
    
    const totalExpense = Object.values(expensesByCategory).reduce((sum, amt) => sum + amt, 0);
    
    // Summary
    const summaryHTML = `
        <h3>Summary</h3>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 15px;">
            <div style="text-align: center;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Total Income</p>
                <h2 style="color: var(--secondary);">${formatCurrency(income)}</h2>
            </div>
            <div style="text-align: center;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Total Expenses</p>
                <h2 style="color: var(--danger);">${formatCurrency(expense)}</h2>
            </div>
            <div style="text-align: center;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Net Savings</p>
                <h2 style="color: ${income - expense >= 0 ? 'var(--secondary)' : 'var(--danger)'};">${formatCurrency(income - expense)}</h2>
            </div>
        </div>
        <div style="margin-top: 20px;">
            <h4>Category Breakdown</h4>
            ${Object.entries(expensesByCategory).map(([catId, amount]) => {
                const category = AppState.categories.find(c => c.id === catId);
                const percentage = (amount / totalExpense * 100).toFixed(1);
                return `
                    <div style="margin: 10px 0;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span><i class="fas ${category?.icon}" style="color: ${category?.color}"></i> ${category?.name || catId}</span>
                            <span>${percentage}% (${formatCurrency(amount)})</span>
                        </div>
                        <div class="progress-bar" style="height: 8px;">
                            <div class="progress-fill" style="width: ${percentage}%; background: ${category?.color || '#95a5a6'}"></div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
    
    document.getElementById('reportSummary').innerHTML = summaryHTML;
    
    // Chart
    const ctx = document.getElementById('reportChart');
    if (reportChart) reportChart.destroy();
    
    const categories = Object.keys(expensesByCategory);
    const amounts = Object.values(expensesByCategory);
    const colors = categories.map(catId => {
        const cat = AppState.categories.find(c => c.id === catId);
        return cat ? cat.color : '#95a5a6';
    });
    
    reportChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories.map(id => {
                const cat = AppState.categories.find(c => c.id === id);
                return cat ? cat.name : id;
            }),
            datasets: [{
                data: amounts,
                backgroundColor: colors
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
    
    // Spending Patterns
    analyzeSpendingPatterns(monthTransactions);
}

// Analyze Spending Patterns
function analyzeSpendingPatterns(transactions) {
    const patterns = [];
    
    // Weekly analysis
    const weeklyExpenses = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        const date = new Date(t.date);
        const day = date.getDay();
        const weekPart = day >= 5 ? 'weekend' : 'weekday';
        weeklyExpenses[weekPart] = (weeklyExpenses[weekPart] || 0) + t.amount;
    });
    
    if (weeklyExpenses.weekend > weeklyExpenses.weekday) {
        patterns.push({
            icon: 'fa-calendar-week',
            text: `You tend to spend more on weekends (${formatCurrency(weeklyExpenses.weekend)} vs ${formatCurrency(weeklyExpenses.weekday || 0)} on weekdays)`,
            color: '#3498db'
        });
    }
    
    // Time-based analysis
    const expenses = transactions.filter(t => t.type === 'expense');
    if (expenses.length > 0) {
        const avgExpense = expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length;
        const highExpenses = expenses.filter(t => t.amount > avgExpense * 2);
        
        if (highExpenses.length > 0) {
            patterns.push({
                icon: 'fa-exclamation-triangle',
                text: `You had ${highExpenses.length} unusually high expense(s) this month`,
                color: '#f39c12'
            });
        }
    }
    
    // Category insights
    const expensesByCategory = {};
    expenses.forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });
    
    const topCategory = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0];
    if (topCategory) {
        const cat = AppState.categories.find(c => c.id === topCategory[0]);
        patterns.push({
            icon: cat?.icon || 'fa-chart-pie',
            text: `Your biggest expense category is ${cat?.name || topCategory[0]} (${formatCurrency(topCategory[1])})`,
            color: cat?.color || '#95a5a6'
        });
    }
    
    const patternsHTML = `
        <h3>Spending Patterns</h3>
        <div style="margin-top: 15px;">
            ${patterns.map(p => `
                <div class="insight-item">
                    <i class="fas ${p.icon}" style="color: ${p.color}; margin-right: 10px;"></i>
                    ${p.text}
                </div>
            `).join('')}
            ${patterns.length === 0 ? '<p style="color: #7f8c8d;">Not enough data to analyze patterns</p>' : ''}
        </div>
    `;
    
    document.getElementById('spendingPatterns').innerHTML = patternsHTML;
}

// Financial Forecast
function generateForecast() {
    const last3Months = [];
    const now = new Date();
    
    for (let i = 2; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthTransactions = AppState.transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
        });
        
        const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expense = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        
        last3Months.push({
            month: date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
            income,
            expense,
            balance: income - expense
        });
    }
    
    // Calculate averages
    const avgIncome = last3Months.reduce((sum, m) => sum + m.income, 0) / last3Months.length;
    const avgExpense = last3Months.reduce((sum, m) => sum + m.expense, 0) / last3Months.length;
    const avgBalance = avgIncome - avgExpense;
    
    // Predict next month
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const predictedIncome = avgIncome;
    const predictedExpense = avgExpense;
    const predictedBalance = predictedIncome - predictedExpense;
    
    const summaryHTML = `
        <h3>Next Month Forecast (${nextMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})</h3>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 15px;">
            <div style="text-align: center; padding: 20px; background: var(--light); border-radius: 10px;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Predicted Income</p>
                <h2 style="color: var(--secondary);">${formatCurrency(predictedIncome)}</h2>
            </div>
            <div style="text-align: center; padding: 20px; background: var(--light); border-radius: 10px;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Predicted Expenses</p>
                <h2 style="color: var(--danger);">${formatCurrency(predictedExpense)}</h2>
            </div>
            <div style="text-align: center; padding: 20px; background: var(--light); border-radius: 10px;">
                <p style="color: #7f8c8d; margin-bottom: 5px;">Expected Balance</p>
                <h2 style="color: ${predictedBalance >= 0 ? 'var(--secondary)' : 'var(--danger)'};">${formatCurrency(predictedBalance)}</h2>
            </div>
        </div>
    `;
    
    document.getElementById('forecastSummary').innerHTML = summaryHTML;
    
    // Chart
    const ctx = document.getElementById('forecastChart');
    if (forecastChart) forecastChart.destroy();
    
    const labels = [...last3Months.map(m => m.month), nextMonth.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })];
    const incomeData = [...last3Months.map(m => m.income), predictedIncome];
    const expenseData = [...last3Months.map(m => m.expense), predictedExpense];
    
    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    borderColor: '#2ecc71',
                    backgroundColor: 'rgba(46, 204, 113, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
    
    // Insights
    const insights = [];
    
    const balanceChange = ((predictedBalance - avgBalance) / Math.abs(avgBalance || 1)) * 100;
    if (balanceChange < -10) {
        insights.push({
            icon: 'fa-exclamation-triangle',
            text: `Warning: Your balance is expected to decrease by ${Math.abs(balanceChange).toFixed(1)}% next month`,
            color: '#e74c3c'
        });
    } else if (balanceChange > 10) {
        insights.push({
            icon: 'fa-chart-line',
            text: `Great! Your balance is expected to increase by ${balanceChange.toFixed(1)}% next month`,
            color: '#2ecc71'
        });
    }
    
    if (predictedExpense > predictedIncome) {
        const deficit = predictedExpense - predictedIncome;
        insights.push({
            icon: 'fa-exclamation-circle',
            text: `You may have a deficit of ${formatCurrency(deficit)} next month. Consider reducing expenses.`,
            color: '#f39c12'
        });
    }
    
    // Savings recommendation
    const savingsRate = ((predictedIncome - predictedExpense) / predictedIncome) * 100;
    if (savingsRate < 20 && savingsRate > 0) {
        insights.push({
            icon: 'fa-piggy-bank',
            text: `Your savings rate is ${savingsRate.toFixed(1)}%. Try to save at least 20% of your income.`,
            color: '#3498db'
        });
    }
    
    const insightsHTML = `
        <h3>AI Insights & Recommendations</h3>
        <div style="margin-top: 15px;">
            ${insights.map(i => `
                <div class="insight-item">
                    <i class="fas ${i.icon}" style="color: ${i.color}; margin-right: 10px;"></i>
                    ${i.text}
                </div>
            `).join('')}
            ${insights.length === 0 ? '<div class="insight-item"><i class="fas fa-check-circle" style="color: #2ecc71; margin-right: 10px;"></i>Your finances look stable! Keep up the good work.</div>' : ''}
        </div>
    `;
    
    document.getElementById('forecastInsights').innerHTML = insightsHTML;
}

// AI Assistant
function handleChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;
    
    const chatMessages = document.getElementById('chatMessages');
    
    // Add user message
    chatMessages.innerHTML += `
        <div class="user-message">
            <p>${message}</p>
        </div>
    `;
    
    input.value = '';
    
    // Generate response
    setTimeout(() => {
        const response = generateAIResponse(message);
        chatMessages.innerHTML += `
            <div class="bot-message">
                <i class="fas fa-robot"></i>
                <p>${response}</p>
            </div>
        `;
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 500);
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Biggest expense
    if (lowerMessage.includes('biggest expense') || lowerMessage.includes('most expensive')) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const expensesByCategory = {};
        AppState.transactions.filter(t => {
            const date = new Date(t.date);
            return t.type === 'expense' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).forEach(t => {
            expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        });
        
        const topCategory = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0];
        if (topCategory) {
            const cat = AppState.categories.find(c => c.id === topCategory[0]);
            return `Your biggest expense this month is <strong>${cat?.name || topCategory[0]}</strong> with a total of <strong>${formatCurrency(topCategory[1])}</strong>. This represents ${((topCategory[1] / Object.values(expensesByCategory).reduce((a,b) => a+b, 0)) * 100).toFixed(1)}% of your total expenses.`;
        }
        return "You haven't recorded any expenses this month yet.";
    }
    
    // Savings goal
    if (lowerMessage.includes('savings goal') || lowerMessage.includes('reach') && lowerMessage.includes('goal')) {
        if (AppState.goals.length === 0) {
            return "You haven't set any financial goals yet. Would you like to create one?";
        }
        
        const goal = AppState.goals[0];
        const remaining = goal.target - goal.current;
        const percentage = (goal.current / goal.target * 100).toFixed(1);
        
        if (remaining <= 0) {
            return `Congratulations! You've already achieved your goal of <strong>${goal.name}</strong>! 🎉`;
        }
        
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthIncome = AppState.transactions.filter(t => {
            const date = new Date(t.date);
            return t.type === 'income' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).reduce((sum, t) => sum + t.amount, 0);
        
        const monthExpense = AppState.transactions.filter(t => {
            const date = new Date(t.date);
            return t.type === 'expense' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).reduce((sum, t) => sum + t.amount, 0);
        
        const monthlyAvailable = monthIncome - monthExpense;
        const monthsNeeded = Math.ceil(remaining / monthlyAvailable);
        
        return `You're ${percentage}% towards your goal of <strong>${goal.name}</strong>. You need <strong>${formatCurrency(remaining)}</strong> more. Based on your current savings rate, you could reach this goal in approximately <strong>${monthsNeeded} month(s)</strong>.`;
    }
    
    // Spending trends
    if (lowerMessage.includes('trend') || lowerMessage.includes('pattern') || lowerMessage.includes('spending')) {
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            const dayExpense = AppState.transactions.filter(t => {
                const tDate = new Date(t.date);
                return t.type === 'expense' && tDate.toDateString() === date.toDateString();
            }).reduce((sum, t) => sum + t.amount, 0);
            
            last7Days.push(dayExpense);
        }
        
        const avgDaily = last7Days.reduce((a, b) => a + b, 0) / 7;
        const trend = last7Days[6] > last7Days[0] ? 'increasing' : 'decreasing';
        
        return `Your spending has been <strong>${trend}</strong> over the past week. Your average daily expense is <strong>${formatCurrency(avgDaily)}</strong>. ${trend === 'increasing' ? 'Consider reviewing your recent purchases to identify areas where you can cut back.' : 'Great job on reducing your expenses!'}`;
    }
    
    // Balance info
    if (lowerMessage.includes('balance') || lowerMessage.includes('how much')) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const income = AppState.transactions.filter(t => {
            const date = new Date(t.date);
            return t.type === 'income' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).reduce((sum, t) => sum + t.amount, 0);
        
        const expense = AppState.transactions.filter(t => {
            const date = new Date(t.date);
            return t.type === 'expense' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).reduce((sum, t) => sum + t.amount, 0);
        
        const balance = income - expense;
        
        return `Your current balance for this month is <strong>${formatCurrency(balance)}</strong> (Income: ${formatCurrency(income)}, Expenses: ${formatCurrency(expense)}). ${balance < 0 ? 'You\'re spending more than you earn this month!' : 'You\'re doing well!'}`;
    }
    
    // Budget status
    if (lowerMessage.includes('budget')) {
        if (AppState.budgets.length === 0) {
            return "You haven't set any budgets yet. Setting budgets can help you control your spending!";
        }
        
        const budgetStatus = AppState.budgets.map(budget => {
            const spent = getMonthlySpending(budget.category);
            const percentage = (spent / budget.limit * 100).toFixed(1);
            const cat = AppState.categories.find(c => c.id === budget.category);
            return `<strong>${cat?.name}</strong>: ${percentage}% used (${formatCurrency(spent)} / ${formatCurrency(budget.limit)})`;
        }).join('<br>');
        
        return `Here's your budget status:<br>${budgetStatus}`;
    }
    
    // Default response
    return "I'm here to help you with your finances! You can ask me about your expenses, savings goals, spending trends, balance, or budget status. What would you like to know?";
}

// Notifications
function addNotification(title, message, type = 'info') {
    const notification = {
        id: generateId(),
        title,
        message,
        type,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    AppState.notifications.unshift(notification);
    if (AppState.notifications.length > 50) {
        AppState.notifications = AppState.notifications.slice(0, 50);
    }
    
    saveToStorage();
    updateNotificationBadge();
    displayNotifications();
}

function updateNotificationBadge() {
    const unread = AppState.notifications.filter(n => !n.read).length;
    document.getElementById('notifBadge').textContent = unread;
    document.getElementById('notifBadge').style.display = unread > 0 ? 'flex' : 'none';
}

function displayNotifications() {
    const container = document.getElementById('notificationList');
    
    if (AppState.notifications.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #7f8c8d; padding: 20px;">No notifications</p>';
        return;
    }
    
    container.innerHTML = AppState.notifications.map(notif => `
        <div class="notification-item ${notif.read ? '' : 'unread'}" onclick="markAsRead('${notif.id}')">
            <h4>${notif.title}</h4>
            <p>${notif.message}</p>
            <small style="color: #95a5a6;">${new Date(notif.timestamp).toLocaleString('id-ID')}</small>
        </div>
    `).join('');
}

function markAsRead(id) {
    const notif = AppState.notifications.find(n => n.id === id);
    if (notif) {
        notif.read = true;
        saveToStorage();
        updateNotificationBadge();
        displayNotifications();
    }
}

function toggleNotificationPanel() {
    const panel = document.getElementById('notificationPanel');
    panel.classList.toggle('active');
    displayNotifications();
}

document.querySelector('.close-panel')?.addEventListener('click', () => {
    document.getElementById('notificationPanel').classList.remove('active');
});

// Motivational Messages
function updateMotivationalMessage() {
    const messages = [
        "Keep up the great work! 💪",
        "Every penny saved is a penny earned! 💰",
        "You're doing amazing! 🌟",
        "Financial freedom is within reach! 🎯",
        "Small steps lead to big results! 🚀",
        "Your future self will thank you! 🙏",
        "Consistency is key to success! 🔑",
        "You're building a better tomorrow! 🌅"
    ];
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthTransactions = AppState.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    const todayTransactions = AppState.transactions.filter(t => {
        const tDate = new Date(t.date);
        const today = new Date();
        return tDate.toDateString() === today.toDateString();
    });
    
    let message;
    
    if (todayTransactions.length === 0) {
        message = "No expenses today, keep it up! 🎉";
    } else {
        const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expense = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        
        if (income > expense) {
            const savingsRate = ((income - expense) / income * 100).toFixed(0);
            message = `You've saved ${savingsRate}% this month, awesome! 🎯`;
        } else {
            message = messages[Math.floor(Math.random() * messages.length)];
        }
    }
    
    document.querySelector('#motivationalMsg span').textContent = message;
}

// Import/Export
function exportToCSV() {
    if (AppState.transactions.length === 0) {
        showNotification('No transactions to export', 'warning');
        return;
    }
    
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Notes'];
    const rows = AppState.transactions.map(t => [
        t.date,
        t.type,
        AppState.categories.find(c => c.id === t.category)?.name || t.category,
        t.amount,
        t.notes || ''
    ]);
    
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(field => `"${field}"`).join(',') + '\n';
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Transactions exported successfully', 'success');
}

function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    Papa.parse(file, {
        header: true,
        complete: (results) => {
            let imported = 0;
            
            results.data.forEach(row => {
                if (row.Date && row.Type && row.Amount) {
                    const category = AppState.categories.find(c => 
                        c.name.toLowerCase() === row.Category?.toLowerCase()
                    )?.id || 'other';
                    
                    AppState.transactions.push({
                        id: generateId(),
                        date: row.Date,
                        type: row.Type.toLowerCase(),
                        category,
                        amount: parseFloat(row.Amount),
                        notes: row.Notes || ''
                    });
                    imported++;
                }
            });
            
            saveToStorage();
            updateDashboard();
            displayTransactions();
            showNotification(`Imported ${imported} transactions successfully`, 'success');
        },
        error: () => {
            showNotification('Error importing file', 'error');
        }
    });
    
    e.target.value = '';
}

// Cloud Sync (Simulated)
function syncToCloud() {
    showNotification('Syncing to cloud...', 'info');
    
    setTimeout(() => {
        showNotification('Data synced successfully! ☁️', 'success');
    }, 1500);
}

// Clear All Data
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone!')) {
        if (confirm('Last confirmation: This will delete all transactions, budgets, and goals!')) {
            AppState.transactions = [];
            AppState.budgets = [];
            AppState.goals = [];
            AppState.notifications = [];
            AppState.categories = [...defaultCategories];
            
            saveToStorage();
            initializeDashboard();
            showNotification('All data cleared', 'success');
        }
    }
}

// Daily Reminder
function checkDailyReminder() {
    const lastReminder = localStorage.getItem('lastReminder');
    const today = new Date().toDateString();
    
    if (lastReminder !== today) {
        const dailyReminderEnabled = document.getElementById('dailyReminder')?.checked;
        
        if (dailyReminderEnabled !== false) {
            setTimeout(() => {
                if (AppState.currentUser) {
                    addNotification(
                        'Daily Reminder',
                        "Don't forget to record your transactions today!",
                        'info'
                    );
                }
            }, 3000);
        }
        
        localStorage.setItem('lastReminder', today);
    }
}

// Modal Helpers
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    
    // Reset form if it's a new entry
    if (modalId === 'transactionModal' && !document.getElementById('transactionId').value) {
        document.getElementById('transactionModalTitle').textContent = 'Add Transaction';
        document.getElementById('transactionForm').reset();
        document.getElementById('transactionDate').valueAsDate = new Date();
        populateCategorySelectors();
    }
    
    if (modalId === 'budgetModal') {
        document.getElementById('budgetForm').reset();
        populateCategorySelectors();
    }
    
    if (modalId === 'goalModal') {
        document.getElementById('goalForm').reset();
    }
    
    if (modalId === 'categoryModal') {
        document.getElementById('categoryForm').reset();
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// Utility Functions
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `toast toast-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 90px;
        right: 20px;
        background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Make functions globally accessible for onclick handlers
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;
window.deleteBudget = deleteBudget;
window.deleteGoal = deleteGoal;
window.updateGoalProgress = updateGoalProgress;
window.deleteCategory = deleteCategory;
window.markAsRead = markAsRead;