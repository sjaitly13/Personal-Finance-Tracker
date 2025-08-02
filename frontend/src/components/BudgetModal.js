import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';

const BudgetModal = ({ budget, onSubmit, onClose, categories, selectedMonth }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const isEditing = !!budget;

  useEffect(() => {
    if (budget) {
      reset({
        category: budget.category,
        amount: budget.amount,
        month_year: budget.month_year,
      });
    } else {
      reset({
        category: '',
        amount: '',
        month_year: selectedMonth,
      });
    }
  }, [budget, reset, selectedMonth]);

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      amount: parseFloat(data.amount),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isEditing ? 'Edit Budget' : 'Add Budget'}
          </h2>
          <button onClick={onClose} className="modal-close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="modal-body">
          <div className="form-group">
            <label htmlFor="category" className="form-label">
              Category *
            </label>
            <select
              id="category"
              {...register('category', {
                required: 'Category is required',
              })}
              className={`form-select ${errors.category ? 'border-danger-color' : ''}`}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="text-danger-color text-sm mt-1">
                {errors.category.message}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="amount" className="form-label">
              Budget Amount *
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              {...register('amount', {
                required: 'Budget amount is required',
                min: {
                  value: 0.01,
                  message: 'Budget amount must be greater than 0',
                },
              })}
              className={`form-input ${errors.amount ? 'border-danger-color' : ''}`}
              placeholder="0.00"
            />
            {errors.amount && (
              <span className="text-danger-color text-sm mt-1">
                {errors.amount.message}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="month_year" className="form-label">
              Month *
            </label>
            <input
              id="month_year"
              type="month"
              {...register('month_year', {
                required: 'Month is required',
              })}
              className={`form-input ${errors.month_year ? 'border-danger-color' : ''}`}
            />
            {errors.month_year && (
              <span className="text-danger-color text-sm mt-1">
                {errors.month_year.message}
              </span>
            )}
          </div>
        </form>

        <div className="modal-footer">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit(handleFormSubmit)}
            className="btn btn-primary"
          >
            {isEditing ? 'Update Budget' : 'Add Budget'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BudgetModal; 