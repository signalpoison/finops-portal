import React from 'react';

export default function KpiCard({ label, value, delta, deltaUp, sub, valueColor }) {
  return (
    <div className="kpi-card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={valueColor ? { color: valueColor } : {}}>{value}</div>
      {delta && <div className={`kpi-delta ${deltaUp ? 'up' : 'down'}`}>{delta}</div>}
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}
