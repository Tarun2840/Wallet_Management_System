from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: str

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: int
    wallet_balance: float
    
    class Config:
        from_attributes = True

# Transaction Schemas
class TransactionBase(BaseModel):
    amount: float
    transaction_type: str
    description: Optional[str] = None

class TransactionCreate(TransactionBase):
    user_id: int

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    timestamp: datetime
    
    class Config:
        from_attributes = True

# Wallet Update Schema
class WalletUpdate(BaseModel):
    amount: float
    description: Optional[str] = "Wallet update"

# Response Schemas
class UsersListResponse(BaseModel):
    users: List[UserResponse]
    total_count: int

class TransactionsListResponse(BaseModel):
    transactions: List[TransactionResponse]
    total_count: int

class WalletUpdateResponse(BaseModel):
    message: str
    new_balance: float
    transaction_id: int