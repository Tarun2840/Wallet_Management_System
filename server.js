const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory database (for simplicity)
let users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    wallet_balance: 100.0
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1234567891",
    wallet_balance: 250.0
  },
  {
    id: 3,
    name: "Bob Johnson",
    email: "bob@example.com",
    phone: "+1234567892",
    wallet_balance: 75.0
  }
];

let transactions = [
  {
    id: 1,
    user_id: 1,
    amount: 100.0,
    transaction_type: "credit",
    description: "Initial balance",
    timestamp: new Date().toISOString()
  },
  {
    id: 2,
    user_id: 2,
    amount: 250.0,
    transaction_type: "credit",
    description: "Initial balance",
    timestamp: new Date().toISOString()
  },
  {
    id: 3,
    user_id: 3,
    amount: 75.0,
    transaction_type: "credit",
    description: "Initial balance",
    timestamp: new Date().toISOString()
  }
];

let nextUserId = 4;
let nextTransactionId = 4;

// API Routes

// 1) List Users API - Fetch all users with wallet balance
app.get('/api/users', (req, res) => {
  res.json({
    users: users,
    total_count: users.length
  });
});

// Get specific user
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json(user);
});

// Create new user (bonus for testing)
app.post('/api/users', (req, res) => {
  const { name, email, phone } = req.body;
  
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Name, email, and phone are required' });
  }
  
  // Check if email already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  
  const newUser = {
    id: nextUserId++,
    name,
    email,
    phone,
    wallet_balance: 0.0
  };
  
  users.push(newUser);
  res.status(201).json(newUser);
});

// 2) Update Wallet API - Add or update amount in user's wallet
app.put('/api/users/:id/wallet', (req, res) => {
  const userId = parseInt(req.params.id);
  const { amount, description = 'Wallet update' } = req.body;
  
  if (typeof amount !== 'number') {
    return res.status(400).json({ error: 'Amount must be a number' });
  }
  
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Check for insufficient balance on debit
  if (amount < 0 && Math.abs(amount) > user.wallet_balance) {
    return res.status(400).json({ error: 'Insufficient wallet balance' });
  }
  
  // Update wallet balance
  user.wallet_balance += amount;
  
  // Create transaction record
  const transaction = {
    id: nextTransactionId++,
    user_id: userId,
    amount: Math.abs(amount),
    transaction_type: amount >= 0 ? 'credit' : 'debit',
    description,
    timestamp: new Date().toISOString()
  };
  
  transactions.push(transaction);
  
  res.json({
    message: `Wallet updated successfully. ${transaction.transaction_type} of $${Math.abs(amount).toFixed(2)}`,
    new_balance: user.wallet_balance,
    transaction_id: transaction.id
  });
});

// 3) Fetch Transactions API - Get all transactions for a specific user
app.get('/api/users/:id/transactions', (req, res) => {
  const userId = parseInt(req.params.id);
  
  // Check if user exists
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Get user transactions, sorted by timestamp (newest first)
  const userTransactions = transactions
    .filter(t => t.user_id === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  res.json({
    transactions: userTransactions,
    total_count: userTransactions.length
  });
});

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
});