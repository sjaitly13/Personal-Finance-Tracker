from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.models import TransactionType

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str

    class Config:
        orm_mode = True

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

# Transaction schemas
class TransactionBase(BaseModel):
    amount: float
    description: str
    category: str
    transaction_type: TransactionType
    date: datetime

    class Config:
        orm_mode = True

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    amount: Optional[float] = None
    description: Optional[str] = None
    category: Optional[str] = None
    transaction_type: Optional[TransactionType] = None
    date: Optional[datetime] = None

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

# Budget schemas
class BudgetBase(BaseModel):
    category: str
    amount: float
    month_year: str  # Format: "YYYY-MM"

    class Config:
        orm_mode = True

class BudgetCreate(BudgetBase):
    pass

class BudgetUpdate(BaseModel):
    category: Optional[str] = None
    amount: Optional[float] = None
    month_year: Optional[str] = None

class BudgetResponse(BudgetBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

# Authentication schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# Analytics schemas
class FinancialSummary(BaseModel):
    total_income: float
    total_expenses: float
    net_income: float
    total_transactions: int

class CategoryBreakdown(BaseModel):
    category: str
    total_amount: float
    transaction_count: int
    percentage: float

class MonthlyTrend(BaseModel):
    month: str
    income: float
    expenses: float
    net_income: float

# Response schemas
class TransactionListResponse(BaseModel):
    transactions: List[TransactionResponse]
    total: int

class BudgetListResponse(BaseModel):
    budgets: List[BudgetResponse]
    total: int

class AnalyticsResponse(BaseModel):
    summary: FinancialSummary
    category_breakdown: List[CategoryBreakdown]
    monthly_trends: List[MonthlyTrend] 