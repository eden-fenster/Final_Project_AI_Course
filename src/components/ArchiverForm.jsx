import React, { useState } from 'react';

export default function ArchiverForm({ onSubmit }) {
  const [urls, setUrls] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!urls.trim()) return;

    setIsSubmitting(true);
    
    // Split by newlines or commas
    const urlList = urls
      .split(/[\n,]+/)
      .map(u => u.trim())
      .filter(u => u.length > 0);
      
    if (urlList.length > 0) {
      onSubmit(urlList);
      setUrls('');
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
      <h2 style={{ marginBottom: '16px', fontSize: '1.5rem' }}>Submit URLs to Archive</h2>
      <p style={{ marginBottom: '24px', color: 'var(--text-secondary)' }}>
        Paste one or multiple URLs (separated by newlines or commas) to save them to the Wayback Machine.
      </p>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <textarea
          className="input-field"
          rows="5"
          placeholder="https://example.com&#10;https://anotherexample.com"
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          style={{ resize: 'vertical', fontFamily: 'monospace' }}
        />
        
        <button 
          type="submit" 
          className="btn-primary" 
          disabled={isSubmitting || !urls.trim()}
          style={{ alignSelf: 'flex-start' }}
        >
          {isSubmitting ? (
            <><span className="spinner" style={{ marginRight: '8px' }}></span> Archiving...</>
          ) : (
            'Archive Now'
          )}
        </button>
      </form>
    </div>
  );
}
