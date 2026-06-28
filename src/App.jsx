import React, { useState, useEffect } from 'react';
import ArchiverForm from './components/ArchiverForm';
import StatusList from './components/StatusList';

function App() {
  const [jobs, setJobs] = useState([]);
  
  // Credentials state
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Load credentials from local storage on mount
  useEffect(() => {
    const savedAccess = localStorage.getItem('wayback_access_key');
    const savedSecret = localStorage.getItem('wayback_secret_key');
    if (savedAccess) setAccessKey(savedAccess);
    if (savedSecret) setSecretKey(savedSecret);
  }, []);

  // Save credentials when updated
  const handleSaveCredentials = (e) => {
    e.preventDefault();
    localStorage.setItem('wayback_access_key', accessKey);
    localStorage.setItem('wayback_secret_key', secretKey);
    alert('Credentials saved locally!');
  };

  const isExtension = window.location.protocol.includes('extension');

  const handleArchiveUrls = async (urlsToArchive) => {
    const newJobs = urlsToArchive.map((url) => ({
      id: crypto.randomUUID(),
      url,
      status: 'pending',
      archivedUrl: null,
      error: null
    }));
    
    setJobs((prev) => [...newJobs, ...prev]);

    for (const job of newJobs) {
      try {
        if (isExtension) {
          // If running as a browser extension, we can bypass CORS natively
          const fetchOptions = {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `url=${encodeURIComponent(job.url)}`
          };

          if (accessKey && secretKey) {
            fetchOptions.headers['Authorization'] = `LOW ${accessKey}:${secretKey}`;
            fetchOptions.headers['Accept'] = 'application/json';
          }

          const response = await fetch(`https://web.archive.org/save/${job.url}`, fetchOptions);
          
          if (response.ok) {
            updateJobStatus(job.id, 'success', { archivedUrl: `https://web.archive.org/web/*/${job.url}` });
          } else {
            updateJobStatus(job.id, 'failed', { error: `Failed with status ${response.status}` });
          }
        } else {
          // Running on web, use the proxy server
          const response = await fetch('/api/save', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: job.url, accessKey, secretKey }),
          });

          const data = await response.json();

          if (response.ok && data.success) {
            updateJobStatus(job.id, 'success', { archivedUrl: data.archivedUrl });
          } else {
            updateJobStatus(job.id, 'failed', { error: data.error || 'Unknown error occurred.' });
          }
        }
      } catch (error) {
        updateJobStatus(job.id, 'failed', { error: 'Network error occurred.' });
      }
    }
  };

  const updateJobStatus = (id, status, extraData = {}) => {
    setJobs((prev) => 
      prev.map(job => 
        job.id === id ? { ...job, status, ...extraData } : job
      )
    );
  };

  const exportToCSV = () => {
    if (jobs.length === 0) return;
    const header = "URL,Status,ArchivedLink,Error\n";
    const csvContent = jobs.map(j => {
      const escapedUrl = `"${j.url.replace(/"/g, '""')}"`;
      const archived = j.archivedUrl ? `"${j.archivedUrl}"` : "";
      const error = j.error ? `"${j.error.replace(/"/g, '""')}"` : "";
      return `${escapedUrl},${j.status},${archived},${error}`;
    }).join("\n");

    const blob = new Blob([header + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "wayback_archive_results.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px', width: '100%' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '16px' }}>Wayback Archiver</h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
          Preserve the web, one link at a time. Fast, reliable, and bulk-ready.
        </p>
        <button 
          onClick={() => setShowSettings(!showSettings)} 
          style={{ background: 'none', border: 'none', color: 'var(--accent-secondary)', textDecoration: 'underline', cursor: 'pointer', marginTop: '16px', fontSize: '0.9rem' }}
        >
          {showSettings ? 'Hide Settings' : 'Authentication Settings (Optional)'}
        </button>
      </header>

      {showSettings && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '12px' }}>Archive.org API Credentials</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '0.9rem' }}>
            Provide your S3 Access and Secret keys to increase rate limits. These are stored locally in your browser.
          </p>
          <form onSubmit={handleSaveCredentials} style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Access Key" 
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
            />
            <input 
              type="password" 
              className="input-field" 
              placeholder="Secret Key" 
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>Save Credentials</button>
          </form>
        </div>
      )}
      
      <main>
        <ArchiverForm onSubmit={handleArchiveUrls} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>Archiving Status</h2>
          {jobs.length > 0 && (
            <button onClick={exportToCSV} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Export to CSV
            </button>
          )}
        </div>
        
        <StatusList jobs={jobs} />
      </main>
      
      <footer style={{ marginTop: '80px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <p>Built with React & Express. Powered by the Internet Archive's Wayback Machine.</p>
      </footer>
    </div>
  );
}

export default App;
