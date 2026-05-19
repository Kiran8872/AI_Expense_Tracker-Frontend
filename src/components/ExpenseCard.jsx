import { useState } from 'react';
import { Calendar, Tag, CreditCard, FileText, Trash2 } from 'lucide-react';
import { deleteExpense } from '../api';

const ExpenseCard = ({ expense, onRefresh, onViewDetails, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setConfirmDelete(true);
  };

  const handleConfirmYes = async (e) => {
    e.stopPropagation();
    setIsDeleting(true);
    setConfirmDelete(false);
    try {
      await deleteExpense(expense._id);
      if (onDelete) onDelete(expense._id);
      onRefresh();
    } catch (error) {
      console.error('Failed to delete', error);
      setIsDeleting(false);
    }
  };

  const handleConfirmNo = (e) => {
    e.stopPropagation();
    setConfirmDelete(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  return (
    <div className="glass-card" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => onViewDetails(expense)}>
      <div className="expense-card-header">
        <div>
          <h3 className="merchant">{expense.merchant}</h3>
          <div className="date" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={14} /> {formatDate(expense.date)}
          </div>
        </div>
        <div className="amount">${expense.amount?.toFixed(2)}</div>
      </div>
      
      <span className="category-tag">{expense.category}</span>
      
      <div className="expense-details">
        <div className="detail-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CreditCard size={14} /> Method</span>
          <span>{expense.paymentMethod}</span>
        </div>
        <div className="detail-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Tag size={14} /> Tax</span>
          <span>${expense.tax?.toFixed(2)}</span>
        </div>
        {expense.items && expense.items.length > 0 && (
          <div className="detail-row">
             <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={14} /> Items</span>
             <span>{expense.items.length}</span>
          </div>
        )}
      </div>

      <div className="action-buttons" style={{ justifyContent: 'flex-end', alignItems: 'center', gap: '0.5rem' }}>
        {confirmDelete ? (
          <>
            <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: '600' }}>Delete?</span>
            <button
              className="action-btn"
              onClick={handleConfirmYes}
              disabled={isDeleting}
              title="Yes, delete"
              style={{ background: 'rgba(239,68,68,0.2)', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: '700', padding: '0.35rem 0.6rem' }}
            >
              Yes
            </button>
            <button
              className="action-btn"
              onClick={handleConfirmNo}
              title="Cancel"
              style={{ fontSize: '0.75rem', fontWeight: '600', padding: '0.35rem 0.6rem' }}
            >
              No
            </button>
          </>
        ) : (
          <button
            className="action-btn delete"
            onClick={handleDeleteClick}
            disabled={isDeleting}
            title="Delete expense"
          >
            {isDeleting ? <span style={{ fontSize: '0.7rem' }}>...</span> : <Trash2 size={18} />}
          </button>
        )}
      </div>
    </div>
  );
};

export default ExpenseCard;
