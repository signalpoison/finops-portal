import React from 'react';

export default function Topbar({ title, period, onPeriod }) {
  return (
    <div className="topbar">
      <h2>{title}</h2>
      <select className="period-select" value={period} onChange={e => onPeriod(e.target.value)}>
        <option value="mtd">Month to Date</option>
        <option value="last30">Last 30 Days</option>
        <option value="last90">Last 90 Days</option>
        <option value="ytd">Year to Date</option>
      </select>
      <button className="btn btn-secondary btn-sm">⬇ Export</button>
      <button className="btn btn-primary btn-sm">+ Add Budget</button>
    </div>
  );
}
