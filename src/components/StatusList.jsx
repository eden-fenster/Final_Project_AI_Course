import React from 'react';

export default function StatusList({ jobs }) {
  if (jobs.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>No URLs submitted yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '30px' }}>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {jobs.map((job) => (
          <div 
            key={job.id} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '16px',
              background: 'rgba(255,255,255,0.8)',
              borderRadius: '8px',
              border: '1px solid var(--glass-border)'
            }}
          >
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '4px' }}>
                {job.url}
              </div>
              
              {job.status === 'pending' && (
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <span className="spinner" style={{ marginRight: '8px', width: '12px', height: '12px' }}></span> Saving to Wayback Machine...
                </div>
              )}
              
              {job.status === 'success' && job.archivedUrl && (
                <a 
                  href={job.archivedUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent-secondary)', fontSize: '0.9rem', textDecoration: 'none' }}
                >
                  View Archived Page ↗
                </a>
              )}
              
              {job.status === 'failed' && (
                <div style={{ color: 'var(--status-failed)', fontSize: '0.9rem' }}>
                  {job.error || 'Failed to archive.'}
                </div>
              )}
            </div>
            
            <div style={{ marginLeft: '16px' }}>
              <span className={`badge badge-${job.status}`}>
                {job.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
