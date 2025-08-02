import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CreditCard, 
  Plus,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { analyticsService, transactionService } from '../services/api';
import toast from 'react-hot-toast';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryData, transactionsData, trendsData, breakdownData] = await Promise.all([
        analyticsService.getSummary(),
        transactionService.getAll({ limit: 5 }),
        analyticsService.getMonthlyTrends({ months: 6 }),
        analyticsService.getCategoryBreakdown({ transaction_type: 'expense' })
      ]);

      setSummary(summaryData);
      setRecentTransactions(transactionsData.transactions);
      setMonthlyTrends(trendsData);
      setCategoryBreakdown(breakdownData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getTransactionIcon = (type) => {
    return type === 'income' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />;
  };

  const getTransactionColor = (type) => {
    return type === 'income' ? 'text-success' : 'text-danger';
  };

  // Chart data for monthly trends
  const lineChartData = {
    labels: monthlyTrends.map(trend => trend.month),
    datasets: [
      {
        label: 'Income',
        data: monthlyTrends.map(trend => trend.income),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Expenses',
        data: monthlyTrends.map(trend => trend.expenses),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return formatCurrency(value);
          },
        },
      },
    },
  };

  // Chart data for category breakdown
  const doughnutChartData = {
    labels: categoryBreakdown.map(item => item.category),
    datasets: [
      {
        data: categoryBreakdown.map(item => item.total_amount),
        backgroundColor: [
          '#3b82f6',
          '#ef4444',
          '#10b981',
          '#f59e0b',
          '#8b5cf6',
          '#ec4899',
          '#06b6d4',
          '#84cc16',
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const percentage = context.parsed / context.dataset.data.reduce((a, b) => a + b, 0) * 100;
            return `${label}: ${formatCurrency(value)} (${percentage.toFixed(1)}%)`;
          },
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
            <p className="text-muted">Welcome back! Here's your financial overview.</p>
          </div>
          <Link to="/transactions" className="btn btn-primary">
            <Plus size={16} />
            Add Transaction
          </Link>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="w-10 h-10 bg-success-color bg-opacity-10 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-success-color" size={20} />
            </div>
          </div>
          <div className="stat-card-value text-success">
            {summary ? formatCurrency(summary.total_income) : '$0.00'}
          </div>
          <div className="stat-card-title">Total Income</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="w-10 h-10 bg-danger-color bg-opacity-10 rounded-lg flex items-center justify-center">
              <TrendingDown className="text-danger-color" size={20} />
            </div>
          </div>
          <div className="stat-card-value text-danger">
            {summary ? formatCurrency(summary.total_expenses) : '$0.00'}
          </div>
          <div className="stat-card-title">Total Expenses</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="w-10 h-10 bg-primary-color bg-opacity-10 rounded-lg flex items-center justify-center">
              <DollarSign className="text-primary-color" size={20} />
            </div>
          </div>
          <div className={`stat-card-value ${summary?.net_income >= 0 ? 'text-success' : 'text-danger'}`}>
            {summary ? formatCurrency(summary.net_income) : '$0.00'}
          </div>
          <div className="stat-card-title">Net Income</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="w-10 h-10 bg-warning-color bg-opacity-10 rounded-lg flex items-center justify-center">
              <CreditCard className="text-warning-color" size={20} />
            </div>
          </div>
          <div className="stat-card-value">
            {summary ? summary.total_transactions : 0}
          </div>
          <div className="stat-card-title">Total Transactions</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Monthly Trends</h3>
          </div>
          <Line data={lineChartData} options={lineChartOptions} />
        </div>

        {/* Category Breakdown Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">Expense Categories</h3>
          </div>
          <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="transaction-table">
        <div className="transaction-table-header">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="transaction-table-title">Recent Transactions</h3>
              <p className="transaction-table-subtitle">
                Your latest financial activities
              </p>
            </div>
            <Link to="/transactions" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>
        </div>
        
        <div className="p-6">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="mx-auto text-muted mb-4" size={48} />
              <h3 className="text-lg font-medium text-muted mb-2">No transactions yet</h3>
              <p className="text-muted mb-4">Start tracking your finances by adding your first transaction.</p>
              <Link to="/transactions" className="btn btn-primary">
                <Plus size={16} />
                Add Transaction
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.transaction_type === 'income' 
                        ? 'bg-success-color bg-opacity-10' 
                        : 'bg-danger-color bg-opacity-10'
                    }`}>
                      {getTransactionIcon(transaction.transaction_type)}
                    </div>
                    <div>
                      <h4 className="font-medium text-primary">{transaction.description}</h4>
                      <p className="text-sm text-muted">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-semibold ${getTransactionColor(transaction.transaction_type)}`}>
                      {transaction.transaction_type === 'income' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </div>
                    <div className="text-sm text-muted">
                      {format(new Date(transaction.date), 'MMM dd, yyyy')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 