import { useState, useEffect } from 'react';
import { fetchExpenses, updateExpense } from '../api';
import ExpenseCard from './ExpenseCard';
import AnalyticsChart from './AnalyticsChart';
import { Search, Filter, X, Download, DollarSign, Calendar as CalendarIcon, Edit2, Save } from 'lucide-react';

const ExpenseList = ({ refreshKey }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  
  // Modal State
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (minAmount) params.minAmount = minAmount;
      if (maxAmount) params.maxAmount = maxAmount;

      const { data } = await fetchExpenses(params);
      setExpenses(data);
    } catch (error) {
      console.error('Failed to load expenses', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [refreshKey, search, category, startDate, endDate, minAmount, maxAmount]);

  const categories = [...new Set(expenses.map(e => e.category).filter(Boolean))];

  const exportToCSV = () => {
    if (expenses.length === 0) return;
    const headers = ['Date', 'Merchant', 'Category', 'Amount', 'Tax', 'Payment Method'];
    const rows = expenses.map(e => [
      new Date(e.date).toLocaleDateString(),
      `"${e.merchant}"`,
      e.category,
      e.amount,
      e.tax,
      e.paymentMethod
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "expenses_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const saveEdit = async () => {
    try {
      const { data } = await updateExpense(selectedExpense._id, editForm);
      setSelectedExpense(data);
      setIsEditing(false);
      loadExpenses(); // refresh list
    } catch (error) {
      console.error("Failed to update expense", error);
    }
  };

  const openModal = (expense) => {
    setSelectedExpense(expense);
    setIsEditing(false);
    setEditForm({
      merchant: expense.merchant,
      amount: expense.amount,
      category: expense.category,
      date: expense.date ? expense.date.substring(0, 10) : ''
    });
  };

  const handleDeleteCard = (deletedId) => {
    if (selectedExpense && selectedExpense._id === deletedId) {
      setSelectedExpense(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Analytics Section */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
           <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Monthly Expense Analytics</h3>
           <button onClick={exportToCSV} className="btn btn-secondary" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
             <Download size={16} /> Export CSV
           </button>
        </div>
        <AnalyticsChart expenses={expenses} />
      </div>

      {/* Filter Section */}
      <div className="glass-card">
        <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Filters</h4>
        <div className="filters">
          <div style={{ position: 'relative', flex: '1 1 200px' }}>
            <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input type="text" placeholder="Search merchant..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }} />
          </div>
          
          <div style={{ position: 'relative', flex: '1 1 150px' }}>
            <Filter size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }}>
              <option value="">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flex: '1 1 250px' }}>
             <div style={{ position: 'relative', flex: 1 }}>
                <CalendarIcon size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }} title="Start Date" />
             </div>
             <div style={{ position: 'relative', flex: 1 }}>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: '100%' }} title="End Date" />
             </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flex: '1 1 200px' }}>
             <div style={{ position: 'relative', flex: 1 }}>
                <DollarSign size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input type="number" placeholder="Min" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} style={{ width: '100%', paddingLeft: '36px' }} />
             </div>
             <div style={{ position: 'relative', flex: 1 }}>
                <input type="number" placeholder="Max" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} style={{ width: '100%', paddingLeft: '10px' }} />
             </div>
          </div>
        </div>
      </div>

      {/* Expenses Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <div className="loader"></div>
        </div>
      ) : expenses.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No expenses found matching filters.</p>
        </div>
      ) : (
        <div className="expense-grid">
          {expenses.map(expense => (
            <ExpenseCard
              key={expense._id}
              expense={expense}
              onRefresh={loadExpenses}
              onViewDetails={openModal}
              onDelete={handleDeleteCard}
            />
          ))}
        </div>
      )}

      {/* Expense Modal */}
      {selectedExpense && (
        <div className="modal-overlay" onClick={() => setSelectedExpense(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Expense Details</h2>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {!isEditing ? (
                  <button className="action-btn" onClick={() => setIsEditing(true)}><Edit2 size={18} /></button>
                ) : (
                  <button className="action-btn" style={{ color: 'var(--success)' }} onClick={saveEdit}><Save size={18} /></button>
                )}
                <button className="modal-close" onClick={() => setSelectedExpense(null)}><X /></button>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              {selectedExpense.imageUrl && (
                <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
                   <img src={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')}${selectedExpense.imageUrl}`} alt="Receipt" style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }} />
                </div>
              )}
              
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Merchant</p>
                {isEditing ? (
                   <input type="text" name="merchant" value={editForm.merchant} onChange={handleEditChange} style={{ width: '100%', marginTop: '0.25rem' }} />
                ) : (
                   <p style={{ fontSize: '1.125rem', fontWeight: '600' }}>{selectedExpense.merchant}</p>
                )}
              </div>
              
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Date</p>
                {isEditing ? (
                   <input type="date" name="date" value={editForm.date} onChange={handleEditChange} style={{ width: '100%', marginTop: '0.25rem' }} />
                ) : (
                   <p style={{ fontSize: '1.125rem', fontWeight: '600' }}>{new Date(selectedExpense.date).toLocaleDateString()}</p>
                )}
              </div>
              
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Category</p>
                {isEditing ? (
                   <input type="text" name="category" value={editForm.category} onChange={handleEditChange} style={{ width: '100%', marginTop: '0.25rem' }} />
                ) : (
                   <span className="category-tag" style={{ marginTop: '0' }}>{selectedExpense.category}</span>
                )}
              </div>
              
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Amount</p>
                {isEditing ? (
                   <input type="number" name="amount" value={editForm.amount} onChange={handleEditChange} style={{ width: '100%', marginTop: '0.25rem' }} />
                ) : (
                   <p style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--success)' }}>${selectedExpense.amount?.toFixed(2)}</p>
                )}
              </div>
            </div>

            {!isEditing && selectedExpense.aiSummary && (
              <div className="ai-summary">
                <h4 style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '1px' }}>AI Summary</h4>
                <p>{selectedExpense.aiSummary}</p>
              </div>
            )}

            {!isEditing && selectedExpense.items && selectedExpense.items.length > 0 && (
              <div className="items-list">
                <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Purchased Items</h4>
                {selectedExpense.items.map((item, idx) => (
                  <div key={idx} className="item-row">
                    <span>{item.quantity ? `${item.quantity}x ` : ''}{item.description}</span>
                    <span style={{ fontWeight: '500' }}>${item.price?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            
            {!isEditing && selectedExpense.rawText && (
               <div style={{ marginTop: '2rem' }}>
                  <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Raw Extracted Data</h4>
                  <pre style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '8px', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--text-secondary)' }}>
                    {selectedExpense.rawText}
                  </pre>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseList;
