import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  Plus, 
  Edit, 
  Trash2, 
  PieChart, 
  Target,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { budgetService, analyticsService } from '../services/api';
import toast from 'react-hot-toast';
import BudgetModal from '../components/BudgetModal';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [budgetVsActual, setBudgetVsActual] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  useEffect(() => {
    loadBudgets();
  }, [selectedMonth]);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const [budgetsData, budgetVsActualData] = await Promise.all([
        budgetService.getAll({ month_year: selectedMonth }),
        analyticsService.getBudgetVsActual(selectedMonth)
      ]);
      
      setBudgets(budgetsData.budgets);
      setBudgetVsActual(budgetVsActualData.comparison || []);
    } catch (error) {
      console.error('Error loading budgets:', error);
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBudget = async (data) => {
    try {
      await budgetService.create(data);
      toast.success('Budget created successfully');
      setShowModal(false);
      loadBudgets();
    } catch (error) {
      console.error('Error creating budget:', error);
      toast.error('Failed to create budget');
    }
  };

  const handleUpdateBudget = async (data) => {
    try {
      await budgetService.update(editingBudget.id, data);
      toast.success('Budget updated successfully');
      setShowModal(false);
      setEditingBudget(null);
      loadBudgets();
    } catch (error) {
      console.error('Error updating budget:', error);
      toast.error('Failed to update budget');
    }
  };

  const handleDeleteBudget = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetService.delete(id);
        toast.success('Budget deleted successfully');
        loadBudgets();
      } catch (error) {
        console.error('Error deleting budget:', error);
        toast.error('Failed to delete budget');
      }
    }
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBudget(null);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getProgressPercentage = (actual, budget) => {
    if (budget === 0) return 0;
    return Math.min((actual / budget) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-danger-color';
    if (percentage >= 75) return 'bg-warning-color';
    return 'bg-success-color';
  };

  const getStatusBadge = (percentage) => {
    if (percentage >= 100) return 'badge-danger';
    if (percentage >= 90) return 'badge-warning';
    return 'badge-success';
  };

  const getStatusText = (percentage) => {
    if (percentage >= 100) return 'Over Budget';
    if (percentage >= 90) return 'Near Limit';
    return 'On Track';
  };

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Healthcare',
    'Utilities',
    'Housing',
    'Education',
    'Travel',
    'Other'
  ];

  // Generate month options for the last 12 months
  const getMonthOptions = () => {
    const options = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const value = format(date, 'yyyy-MM');
      const label = format(date, 'MMMM yyyy');
      options.push({ value, label });
    }
    
    return options;
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-primary">Budgets</h1>
          <p className="text-muted">Set and track your monthly spending limits</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary"
        >
          <Plus size={16} />
          Add Budget
        </button>
      </div>

      {/* Month Selector */}
      <div className="card mb-6">
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <label className="form-label mb-0">Select Month:</label>
            <select
              className="form-select w-auto"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {getMonthOptions().map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Budget Overview */}
      {!loading && budgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="stat-card">
            <div className="stat-card-header">
              <div className="w-10 h-10 bg-primary-color bg-opacity-10 rounded-lg flex items-center justify-center">
                <Target className="text-primary-color" size={20} />
              </div>
            </div>
            <div className="stat-card-value">
              {formatCurrency(budgets.reduce((sum, budget) => sum + budget.amount, 0))}
            </div>
            <div className="stat-card-title">Total Budget</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <div className="w-10 h-10 bg-warning-color bg-opacity-10 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-warning-color" size={20} />
              </div>
            </div>
            <div className="stat-card-value">
              {formatCurrency(budgetVsActual.reduce((sum, item) => sum + item.actual_amount, 0))}
            </div>
            <div className="stat-card-title">Total Spent</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <div className="w-10 h-10 bg-success-color bg-opacity-10 rounded-lg flex items-center justify-center">
                <TrendingDown className="text-success-color" size={20} />
              </div>
            </div>
            <div className="stat-card-value">
              {formatCurrency(budgets.reduce((sum, budget) => sum + budget.amount, 0) - 
                            budgetVsActual.reduce((sum, item) => sum + item.actual_amount, 0))}
            </div>
            <div className="stat-card-title">Remaining</div>
          </div>
        </div>
      )}

      {/* Budgets List */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold">Budget Categories</h3>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner"></div>
            </div>
          ) : budgets.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted mb-4">
                <PieChart size={48} className="mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-muted mb-2">No budgets set for this month</h3>
              <p className="text-muted mb-4">Start by creating your first budget category.</p>
              <button
                onClick={() => setShowModal(true)}
                className="btn btn-primary"
              >
                <Plus size={16} />
                Add Budget
              </button>
            </div>
          ) : (
            <div className="space-y-4 p-6">
              {budgets.map((budget) => {
                const actualData = budgetVsActual.find(item => item.category === budget.category);
                const actualAmount = actualData ? actualData.actual_amount : 0;
                const percentage = getProgressPercentage(actualAmount, budget.amount);
                
                return (
                  <div key={budget.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-medium text-primary">{budget.category}</h4>
                        <p className="text-sm text-muted">
                          Budget: {formatCurrency(budget.amount)} | 
                          Spent: {formatCurrency(actualAmount)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`badge ${getStatusBadge(percentage)}`}>
                          {getStatusText(percentage)}
                        </span>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => openEditModal(budget)}
                            className="btn btn-outline btn-sm"
                            title="Edit"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteBudget(budget.id)}
                            className="btn btn-outline btn-sm text-danger"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-2">
                      <div className="flex justify-between text-sm text-muted mb-1">
                        <span>{percentage.toFixed(1)}% used</span>
                        <span>{formatCurrency(actualAmount)} / {formatCurrency(budget.amount)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProgressColor(percentage)}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {actualData && actualData.variance !== 0 && (
                      <div className={`text-sm ${actualData.variance > 0 ? 'text-success' : 'text-danger'}`}>
                        {actualData.variance > 0 ? '+' : ''}{formatCurrency(actualData.variance)} 
                        {actualData.variance > 0 ? ' under budget' : ' over budget'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Budget Modal */}
      {showModal && (
        <BudgetModal
          budget={editingBudget}
          onSubmit={editingBudget ? handleUpdateBudget : handleCreateBudget}
          onClose={closeModal}
          categories={categories}
          selectedMonth={selectedMonth}
        />
      )}
    </div>
  );
};

export default Budgets; 