import { useState } from 'react';
import { Sparkles, BrainCircuit } from 'lucide-react';
import UploadForm from './components/UploadForm';
import ExpenseList from './components/ExpenseList';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <BrainCircuit size={32} color="var(--accent-primary)" />
          <span>NeuroSense Expenses</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(139, 92, 246, 0.1)', padding: '0.5rem 1rem', borderRadius: '999px', fontSize: '0.875rem', fontWeight: '500', color: 'var(--accent-primary)' }}>
          <Sparkles size={16} /> AI-Powered
        </div>
      </header>

      <main className="dashboard">
        <div>
          <UploadForm onUploadSuccess={handleUploadSuccess} />
          
          <div className="glass-card" style={{ marginTop: '2rem' }}>
             <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Sparkles size={18} color="var(--accent-secondary)" /> Smart Analytics
             </h3>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                Upload receipts and let Gemini AI automatically categorize and extract all details perfectly. No manual entry needed.
             </p>
             <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                   <span style={{ color: 'var(--text-secondary)' }}>Accuracy rate</span>
                   <span style={{ color: 'var(--success)', fontWeight: '600' }}>99.8%</span>
                </div>
                <div style={{ width: '100%', background: 'rgba(0,0,0,0.5)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                   <div style={{ width: '99.8%', background: 'var(--success)', height: '100%' }}></div>
                </div>
             </div>
          </div>
        </div>

        <div>
          <ExpenseList refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}

export default App;
