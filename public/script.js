// API Base URL
const API_BASE = '/api';

// DOM Elements
const usersList = document.getElementById('usersList');
const walletForm = document.getElementById('walletForm');
const userIdSelect = document.getElementById('userId');
const transactionUserIdSelect = document.getElementById('transactionUserId');
const transactionsList = document.getElementById('transactionsList');
const walletResult = document.getElementById('walletResult');
const refreshUsersBtn = document.getElementById('refreshUsers');
const fetchTransactionsBtn = document.getElementById('fetchTransactions');

// Utility function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Utility function to format date
function formatDate(dateString) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(dateString));
}

// Show result message
function showResult(message, isError = false) {
    walletResult.innerHTML = message;
    walletResult.className = `result ${isError ? 'error' : 'success'}`;
    walletResult.style.display = 'block';
    
    // Hide after 5 seconds
    setTimeout(() => {
        walletResult.style.display = 'none';
    }, 5000);
}

// Fetch and display users
async function fetchUsers() {
    try {
        usersList.innerHTML = '<div class="loading">Loading users...</div>';
        
        const response = await fetch(`${API_BASE}/users`);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch users');
        }
        
        displayUsers(data.users);
        populateUserSelects(data.users);
        
    } catch (error) {
        usersList.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Display users in the grid
function displayUsers(users) {
    if (users.length === 0) {
        usersList.innerHTML = '<div class="empty-state">No users found</div>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="user-card">
            <div class="user-name">${user.name}</div>
            <div class="user-details">
                📧 ${user.email}<br>
                📱 ${user.phone}
            </div>
            <div class="wallet-balance">
                ${formatCurrency(user.wallet_balance)}
            </div>
        </div>
    `).join('');
}

// Populate user select dropdowns
function populateUserSelects(users) {
    const userOptions = users.map(user => 
        `<option value="${user.id}">${user.name} (${formatCurrency(user.wallet_balance)})</option>`
    ).join('');
    
    userIdSelect.innerHTML = '<option value="">Choose a user...</option>' + userOptions;
    transactionUserIdSelect.innerHTML = '<option value="">Choose a user...</option>' + userOptions;
}

// Handle wallet update form submission
walletForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userId = userIdSelect.value;
    const amount = parseFloat(document.getElementById('amount').value);
    const description = document.getElementById('description').value || 'Wallet update';
    
    if (!userId) {
        showResult('Please select a user', true);
        return;
    }
    
    if (isNaN(amount) || amount === 0) {
        showResult('Please enter a valid amount', true);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users/${userId}/wallet`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ amount, description })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to update wallet');
        }
        
        showResult(`✅ ${data.message}. New balance: ${formatCurrency(data.new_balance)}`);
        
        // Reset form
        walletForm.reset();
        
        // Refresh users to show updated balance
        fetchUsers();
        
    } catch (error) {
        showResult(`❌ ${error.message}`, true);
    }
});

// Fetch and display transactions
async function fetchTransactions() {
    const userId = transactionUserIdSelect.value;
    
    if (!userId) {
        showResult('Please select a user to view transactions', true);
        return;
    }
    
    try {
        transactionsList.innerHTML = '<div class="loading">Loading transactions...</div>';
        
        const response = await fetch(`${API_BASE}/users/${userId}/transactions`);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch transactions');
        }
        
        displayTransactions(data.transactions);
        
    } catch (error) {
        transactionsList.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Display transactions
function displayTransactions(transactions) {
    if (transactions.length === 0) {
        transactionsList.innerHTML = '<div class="empty-state">No transactions found</div>';
        return;
    }
    
    transactionsList.innerHTML = transactions.map(transaction => `
        <div class="transaction-item ${transaction.transaction_type}">
            <div class="transaction-header">
                <span class="transaction-type ${transaction.transaction_type}">
                    ${transaction.transaction_type}
                </span>
                <span class="transaction-amount ${transaction.transaction_type}">
                    ${transaction.transaction_type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
                </span>
            </div>
            <div class="transaction-description">${transaction.description}</div>
            <div class="transaction-timestamp">${formatDate(transaction.timestamp)}</div>
        </div>
    `).join('');
}

// Event listeners
refreshUsersBtn.addEventListener('click', fetchUsers);
fetchTransactionsBtn.addEventListener('click', fetchTransactions);

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
});