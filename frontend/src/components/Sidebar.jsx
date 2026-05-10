import React from 'react';

const NAV = [
  { section: 'Overview' },
  { id: 'dashboard',       icon: '📊', label: 'Dashboard'       },
  { id: 'costs',           icon: '💰', label: 'Cost Explorer'    },
  { id: 'budgets',         icon: '🎯', label: 'Budgets'          },
  { section: 'Optimize' },
  { id: 'recommendations', icon: '💡', label: 'Recommendations', badge: true },
  { id: 'anomalies',       icon: '🔔', label: 'Anomalies',       badge: true },
  { id: 'waste',           icon: '🗑', label: 'Waste Finder'     },
  { section: 'Govern' },
  { id: 'allocation',      icon: '🏷', label: 'Allocation'       },
  { id: 'settings',        icon: '⚙', label: 'Settings'         },
];

const BADGES = { recommendations: 12, anomalies: 3 };

export default function Sidebar({ currentPage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <h1>☁ CloudFinOps</h1>
        <p>Multicloud Cost Intelligence</p>
      </div>

      <nav className="nav">
        {NAV.map((item, i) =>
          item.section ? (
            <div key={i} className="nav-section">{item.section}</div>
          ) : (
            <button
              key={item.id}
              className={`nav-item${currentPage === item.id ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
              {item.badge && BADGES[item.id] > 0 && (
                <span className="nav-badge">{BADGES[item.id]}</span>
              )}
            </button>
          )
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">KN</div>
        <div>
          <div className="name">Kenneth</div>
          <div className="role">FinOps Lead</div>
        </div>
      </div>
    </aside>
  );
}
