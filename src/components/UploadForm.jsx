import { useState, useRef } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { uploadExpense } from '../api';

const UploadForm = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Please upload a valid image file (JPEG, PNG, WEBP)');
      return;
    }

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image first.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      await uploadExpense(formData);
      setFile(null);
      setPreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload and analyze image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card upload-section" style={{ position: 'relative' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' }}>Add New Expense</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Upload a receipt, invoice, or bill for AI analysis.</p>

      {error && <div style={{ color: 'var(--danger)', background: 'rgba(239,68,68,0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div 
          className={`drop-zone ${isDragActive ? 'active' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
        >
          {preview ? (
            <img src={preview} alt="Preview" className="preview-img" />
          ) : (
            <>
              <UploadCloud />
              <div>
                <p style={{ fontWeight: '500' }}>Click or drag image to upload</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>SVG, PNG, JPG or WEBP</p>
              </div>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
            accept="image/jpeg, image/png, image/webp"
          />
        </div>

        {file && (
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
             <button type="button" className="btn btn-secondary" onClick={() => { setFile(null); setPreview(''); }}>
                Cancel
             </button>
             <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Receipt'}
             </button>
          </div>
        )}
      </form>

      {loading && (
        <div className="loading-overlay">
          <Loader2 className="loader" style={{ width: '48px', height: '48px', marginBottom: '1rem' }} />
          <h3 style={{ color: 'white', fontWeight: '500' }}>Gemini is analyzing your receipt...</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Extracting merchant, amount, items and more</p>
        </div>
      )}
    </div>
  );
};

export default UploadForm;
