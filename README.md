# Wallet Management System

A simple FastAPI application for managing user wallets and transactions.

## Features

1. **List Users API** - Fetch all users with their wallet balances
2. **Update Wallet API** - Add or deduct money from user wallets
3. **Fetch Transactions API** - Get transaction history for any user

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the application:
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload
```

## API Documentation

Visit `http://localhost:8000/docs` for interactive Swagger documentation.

## API Endpoints

### 1. List All Users
- **GET** `/users`
- Returns all users with their wallet balances

### 2. Update User Wallet
- **PUT** `/users/{user_id}/wallet`
- Add or deduct money from a user's wallet
- Request body: `{"amount": 50.0, "description": "Top up"}`

### 3. Get User Transactions
- **GET** `/users/{user_id}/transactions`
- Fetch all transactions for a specific user

### 4. Get Specific User
- **GET** `/users/{user_id}`
- Get details of a specific user

### 5. Create User (Bonus)
- **POST** `/users`
- Create a new user for testing

## Sample Data

The application starts with 3 sample users:
- John Doe (john@example.com) - $100.00
- Jane Smith (jane@example.com) - $250.00
- Bob Johnson (bob@example.com) - $75.00

## Database

Uses SQLite database (`wallet_app.db`) with two tables:
- `users` - User information and wallet balance
- `transactions` - Transaction history

## Testing

1. Visit `http://localhost:8000/docs` for Swagger UI
2. Test the APIs using the interactive documentation
3. View the database file `wallet_app.db` that gets created automatically