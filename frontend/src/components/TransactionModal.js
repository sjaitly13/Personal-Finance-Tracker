import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';

const TransactionModal = ({ transaction, onSubmit, onClose, categories }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const isEditing = !!transaction;

  useEffect(() => {
    if (transaction) {
      reset({
        description: transaction.description,
        amount: transaction.amount,
        category: transaction.category,
        transaction_type: transaction.transaction_type,
        date: format(new Date(transaction.date), 'yyyy-MM-dd'),
      });
    } else {
      reset({
        description: '',
        amount: '',
        category: '',
        transaction_type: 'expense',
        date: format(new Date(), 'yyyy-MM-dd'),
      });
    }
  }, [transaction, reset]);

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      amount: parseFloat(data.amount),
      date: new Date(data.date).toISOString(),
    });
  };

  const format = (date, formatString) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return formatString
      .replace('yyyy', year)
      .replace('MM', month)
      .replace('dd', day);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button onClick={onClose} className="modal-close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="modal-body">
          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description *
            </label>
            <input
              id="description"
              type="text"
              {...register('description', {
                required: 'Description is required',
                minLength: {
                  value: 2,
                  message: 'Description must be at least 2 characters',
                },
              })}
              className={`form-input ${errors.description ? 'border-danger-color' : ''}`}
              placeholder="Enter transaction description"
            />
            {errors.description && (
              <span className="text-danger-color text-sm mt-1">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="amount" className="form-label">
              Amount *
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              {...register('amount', {
                required: 'Amount is required',
                min: {
                  value: 0.01,
                  message: 'Amount must be greater than 0',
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
            <label htmlFor="transaction_type" className="form-label">
              Type *
            </label>
            <select
              id="transaction_type"
              {...register('transaction_type', {
                required: 'Transaction type is required',
              })}
              className={`form-select ${errors.transaction_type ? 'border-danger-color' : ''}`}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            {errors.transaction_type && (
              <span className="text-danger-color text-sm mt-1">
                {errors.transaction_type.message}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="date" className="form-label">
              Date *
            </label>
            <input
              id="date"
              type="date"
              {...register('date', {
                required: 'Date is required',
              })}
              className={`form-input ${errors.date ? 'border-danger-color' : ''}`}
            />
            {errors.date && (
              <span className="text-danger-color text-sm mt-1">
                {errors.date.message}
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
            {isEditing ? 'Update Transaction' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal; 