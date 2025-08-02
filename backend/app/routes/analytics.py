from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from typing import List, Optional
from datetime import datetime, timedelta
from app.database.database import get_db
from app.models.models import User, Transaction, TransactionType, Budget
from app.schemas.schemas import (
    AnalyticsResponse,
    FinancialSummary,
    CategoryBreakdown,
    MonthlyTrend
)
from app.auth.auth import get_current_user

router = APIRouter()

@router.get("/summary", response_model=FinancialSummary)
def get_financial_summary(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get financial summary for the current user."""
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    
    # Calculate totals
    income_result = query.filter(Transaction.transaction_type == TransactionType.INCOME).with_entities(
        func.sum(Transaction.amount)
    ).scalar() or 0
    
    expense_result = query.filter(Transaction.transaction_type == TransactionType.EXPENSE).with_entities(
        func.sum(Transaction.amount)
    ).scalar() or 0
    
    total_transactions = query.count()
    net_income = income_result - expense_result
    
    return FinancialSummary(
        total_income=float(income_result),
        total_expenses=float(expense_result),
        net_income=float(net_income),
        total_transactions=total_transactions
    )

@router.get("/category-breakdown", response_model=List[CategoryBreakdown])
def get_category_breakdown(
    transaction_type: Optional[TransactionType] = None,
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get spending breakdown by category."""
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    if transaction_type:
        query = query.filter(Transaction.transaction_type == transaction_type)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    
    # Get category breakdown
    category_data = query.with_entities(
        Transaction.category,
        func.sum(Transaction.amount).label('total_amount'),
        func.count(Transaction.id).label('transaction_count')
    ).group_by(Transaction.category).all()
    
    # Calculate total for percentage
    total_amount = sum(item.total_amount for item in category_data) if category_data else 0
    
    breakdown = []
    for item in category_data:
        percentage = (item.total_amount / total_amount * 100) if total_amount > 0 else 0
        breakdown.append(CategoryBreakdown(
            category=item.category,
            total_amount=float(item.total_amount),
            transaction_count=item.transaction_count,
            percentage=round(percentage, 2)
        ))
    
    return breakdown

@router.get("/monthly-trends", response_model=List[MonthlyTrend])
def get_monthly_trends(
    months: int = Query(6, ge=1, le=24),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get monthly spending trends."""
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=months * 30)
    
    # Get monthly data
    monthly_data = db.query(
        extract('year', Transaction.date).label('year'),
        extract('month', Transaction.date).label('month'),
        Transaction.transaction_type,
        func.sum(Transaction.amount).label('amount')
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start_date,
        Transaction.date <= end_date
    ).group_by(
        extract('year', Transaction.date),
        extract('month', Transaction.date),
        Transaction.transaction_type
    ).all()
    
    # Organize data by month
    monthly_trends = {}
    for item in monthly_data:
        month_key = f"{item.year}-{item.month:02d}"
        if month_key not in monthly_trends:
            monthly_trends[month_key] = {'income': 0, 'expenses': 0}
        
        if item.transaction_type == TransactionType.INCOME:
            monthly_trends[month_key]['income'] = float(item.amount)
        else:
            monthly_trends[month_key]['expenses'] = float(item.amount)
    
    # Convert to response format
    trends = []
    for month, data in sorted(monthly_trends.items()):
        net_income = data['income'] - data['expenses']
        trends.append(MonthlyTrend(
            month=month,
            income=data['income'],
            expenses=data['expenses'],
            net_income=net_income
        ))
    
    return trends

@router.get("/budget-vs-actual")
def get_budget_vs_actual(
    month_year: str = Query(..., description="Format: YYYY-MM"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Compare budget vs actual spending for a specific month."""
    # Get budgets for the month
    budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month_year == month_year
    ).all()
    
    # Get actual spending for the month
    start_date = datetime.strptime(f"{month_year}-01", "%Y-%m-%d")
    if month_year.endswith("12"):
        end_date = datetime.strptime(f"{month_year[:4]}-12-31", "%Y-%m-%d")
    else:
        next_month = f"{month_year[:4]}-{int(month_year[5:])+1:02d}"
        end_date = datetime.strptime(f"{next_month}-01", "%Y-%m-%d") - timedelta(days=1)
    
    actual_spending = db.query(
        Transaction.category,
        func.sum(Transaction.amount).label('amount')
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == TransactionType.EXPENSE,
        Transaction.date >= start_date,
        Transaction.date <= end_date
    ).group_by(Transaction.category).all()
    
    # Create comparison
    comparison = []
    for budget in budgets:
        actual_amount = next(
            (item.amount for item in actual_spending if item.category == budget.category),
            0
        )
        variance = budget.amount - actual_amount
        percentage_used = (actual_amount / budget.amount * 100) if budget.amount > 0 else 0
        
        comparison.append({
            "category": budget.category,
            "budget_amount": float(budget.amount),
            "actual_amount": float(actual_amount),
            "variance": float(variance),
            "percentage_used": round(percentage_used, 2),
            "status": "under_budget" if variance >= 0 else "over_budget"
        })
    
    return {
        "month_year": month_year,
        "comparison": comparison
    } 