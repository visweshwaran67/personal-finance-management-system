import React from 'react';

export const DashboardSkeleton = () => {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-welcome">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="skeleton" style={{ width: '240px', height: '30px' }} />
          <div className="skeleton" style={{ width: '310px', height: '18px' }} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div className="skeleton" style={{ width: '100px', height: '40px' }} />
          <div className="skeleton" style={{ width: '130px', height: '40px' }} />
        </div>
      </div>

      <div className="summary-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>

      <div className="skeleton skeleton-chart" style={{ marginBottom: '2rem' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton skeleton-row" />
        ))}
      </div>
    </div>
  );
};

export const TableSkeleton = () => {
  return (
    <div aria-busy="true" aria-label="Loading transactions" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="skeleton" style={{ width: '220px', height: '32px' }} />
      <div className="skeleton" style={{ width: '100%', height: '84px', borderRadius: 'var(--radius-lg)' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton skeleton-row" />
        ))}
      </div>
    </div>
  );
};
