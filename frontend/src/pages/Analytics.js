import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3,
  Calendar,
  Filter
} from 'lucide-react';
import { analyticsService } from '../services/api';
import toast from 'react-hot-toast';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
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
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    transaction_type: '',
  });

  useEffect(() => {
    loadAnalytics();
  }, [filters]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [summaryData, breakdownData, trendsData] = await Promise.all([
        analyticsService.getSummary(filters),
        analyticsService.getCategoryBreakdown(filters),
        analyticsService.getMonthlyTrends({ months: 12 })
      ]);

      setSummary(summaryData);
      setCategoryBreakdown(breakdownData);
      setMonthlyTrends(trendsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics data');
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

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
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
        fill: true,
      },
      {
        label: 'Expenses',
        data: monthlyTrends.map(trend => trend.expenses),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Net Income',
        data: monthlyTrends.map(trend => trend.net_income),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: false,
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
    interaction: {
      intersect: false,
      mode: 'index',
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
          '#f97316',
          '#6366f1',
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

  // Chart data for category comparison
  const barChartData = {
    labels: categoryBreakdown.map(item => item.category),
    datasets: [
      {
        label: 'Amount',
        data: categoryBreakdown.map(item => item.total_amount),
        backgroundColor: categoryBreakdown.map((_, index) => 
          `hsl(${(index * 36) % 360}, 70%, 60%)`
        ),
        borderColor: categoryBreakdown.map((_, index) => 
          `hsl(${(index * 36) % 360}, 70%, 50%)`
        ),
        borderWidth: 1,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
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

  const clearFilters = () => {
    setFilters({
      start_date: '',
      end_date: '',
      transaction_type: '',
    });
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
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-primary">Analytics</h1>
        <p className="text-muted">Detailed insights into your financial patterns</p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="card-header">
          <div className="flex items-center space-x-2">
            <Filter size={20} />
            <h3 className="font-semibold">Filters</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-input"
                value={filters.start_date}
                onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-input"
                value={filters.end_date}
                onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Transaction Type</label>
              <select
                className="form-select"
                value={filters.transaction_type}
                onChange={(e) => setFilters({ ...filters, transaction_type: e.target.value })}
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="btn btn-outline btn-sm"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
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
              <BarChart3 className="text-warning-color" size={20} />
            </div>
          </div>
          <div className="stat-card-value">
            {summary ? summary.total_transactions : 0}
          </div>
          <div className="stat-card-title">Total Transactions</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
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
            <h3 className="chart-title">Category Breakdown</h3>
          </div>
          <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
        </div>
      </div>

      {/* Category Comparison Chart */}
      <div className="chart-container mb-6">
        <div className="chart-header">
          <h3 className="chart-title">Category Comparison</h3>
        </div>
        <Bar data={barChartData} options={barChartOptions} />
      </div>

      {/* Category Details Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold">Category Details</h3>
        </div>
        <div className="card-body p-0">
          {categoryBreakdown.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted mb-4">
                <BarChart3 size={48} className="mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-muted mb-2">No data available</h3>
              <p className="text-muted">Try adjusting your filters or add some transactions.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Total Amount</th>
                    <th>Transaction Count</th>
                    <th>Percentage</th>
                    <th>Average per Transaction</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryBreakdown.map((item) => (
                    <tr key={item.category}>
                      <td>
                        <span className="badge badge-info">{item.category}</span>
                      </td>
                      <td className="font-semibold">
                        {formatCurrency(item.total_amount)}
                      </td>
                      <td>{item.transaction_count}</td>
                      <td>{formatPercentage(item.percentage)}</td>
                      <td>
                        {formatCurrency(item.total_amount / item.transaction_count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics; 