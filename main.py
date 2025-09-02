from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from database import get_db, create_tables, User, Transaction
from schemas import (
    UserResponse, TransactionResponse, WalletUpdate, 
    UsersListResponse, TransactionsListResponse, WalletUpdateResponse,
    UserCreate
)

# Create FastAPI app
app = FastAPI(
    title="Wallet Management System",
    description="A simple wallet management system with user and transaction APIs",
    version="1.0.0"
)

# Create database tables on startup
@app.on_event("startup")
def startup_event():
    create_tables()
    # Add some sample data if no users exist
    db = next(get_db())
    if db.query(User).count() == 0:
        sample_users = [
            User(name="John Doe", email="john@example.com", phone="+1234567890", wallet_balance=100.0),
            User(name="Jane Smith", email="jane@example.com", phone="+1234567891", wallet_balance=250.0),
            User(name="Bob Johnson", email="bob@example.com", phone="+1234567892", wallet_balance=75.0),
        ]
        for user in sample_users:
            db.add(user)
        db.commit()
    db.close()

# Root endpoint
@app.get("/")
def read_root():
    return {
        "message": "Welcome to Wallet Management System",
        "docs": "/docs",
        "endpoints": {
            "users": "/users",
            "update_wallet": "/users/{user_id}/wallet",
            "transactions": "/users/{user_id}/transactions"
        }
    }

# 1) List Users API - Fetch all users with wallet balance
@app.get("/users", response_model=UsersListResponse, tags=["Users"])
def list_users(db: Session = Depends(get_db)):
    """
    Fetch all users details including name, email, phone, and wallet balance.
    """
    users = db.query(User).all()
    return UsersListResponse(
        users=users,
        total_count=len(users)
    )

# Create user endpoint (bonus for testing)
@app.post("/users", response_model=UserResponse, tags=["Users"])
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user (for testing purposes).
    """
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    db_user = User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# 2) Update Wallet API - Add or update amount in user's wallet
@app.put("/users/{user_id}/wallet", response_model=WalletUpdateResponse, tags=["Wallet"])
def update_wallet(
    user_id: int, 
    wallet_update: WalletUpdate, 
    db: Session = Depends(get_db)
):
    """
    Add or update amount in a specific user's wallet.
    Positive amount = Credit, Negative amount = Debit.
    """
    # Find user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Determine transaction type
    transaction_type = "credit" if wallet_update.amount >= 0 else "debit"
    
    # Check if debit amount exceeds balance
    if wallet_update.amount < 0 and abs(wallet_update.amount) > user.wallet_balance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient wallet balance"
        )
    
    # Update wallet balance
    user.wallet_balance += wallet_update.amount
    
    # Create transaction record
    transaction = Transaction(
        user_id=user_id,
        amount=abs(wallet_update.amount),
        transaction_type=transaction_type,
        description=wallet_update.description
    )
    
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    db.refresh(user)
    
    return WalletUpdateResponse(
        message=f"Wallet updated successfully. {transaction_type.title()} of ${abs(wallet_update.amount):.2f}",
        new_balance=user.wallet_balance,
        transaction_id=transaction.id
    )

# 3) Fetch Transactions API - Get all transactions for a specific user
@app.get("/users/{user_id}/transactions", response_model=TransactionsListResponse, tags=["Transactions"])
def get_user_transactions(user_id: int, db: Session = Depends(get_db)):
    """
    Fetch all wallet transactions for a specific user by user_id.
    """
    # Check if user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get all transactions for the user, ordered by timestamp (newest first)
    transactions = db.query(Transaction).filter(
        Transaction.user_id == user_id
    ).order_by(Transaction.timestamp.desc()).all()
    
    return TransactionsListResponse(
        transactions=transactions,
        total_count=len(transactions)
    )

# Get specific user details
@app.get("/users/{user_id}", response_model=UserResponse, tags=["Users"])
def get_user(user_id: int, db: Session = Depends(get_db)):
    """
    Get specific user details by user_id.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)