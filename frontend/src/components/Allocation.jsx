import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { api } from '../api';

const FONT = { family:"-apple-system,'Segoe UI',sans-serif", size:11 };
const GRID = 'rgba(48,54,61,0.8)';

export default function Allocation() {
  const [data, setData] = useState(null);

  useEffect(() => { api.getAllocation().then(setData).catch(console.error); }, []);

  async function exportCsv() {
    const blob = await api.exportAllocationCsv();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'allocation-may-2026.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;

  const { items } = data;

  const chartData = {
    labels: items.map(r => r.team),
    datasets: [
      { label:'AWS',   data:items.map(r=>r.aws),   backgroundColor:'rgba(255,153,0,.8)' },
      { label:'Azure', data:items.map(r=>r.azure), backgroundColor:'rgba(0,120,212,.8)'  },
      { label:'GCP',   data:items.map(r=>r.gcp),   backgroundColor:'rgba(66,133,244,.8)' },
    ],
  };
  const chartOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#8b949e', font:FONT, boxWidth:10 } }, tooltip:{ mode:'index' } },
    scales:{
      x:{ stacked:true, ticks:{ color:'#8b949e', font:FONT }, grid:{ color:GRID } },
      y:{ stacked:true, ticks:{ color:'#8b949e', font:FONT, callback:v=>'$'+(v/1000).toFixed(0)+'k' }, grid:{ color:GRID } },
    },
  };

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="card-title">Cost Allocation by Team — May 2026</div>
        </div>
        <div className="chart-wrap" style={{height:260}}><Bar data={chartData} options={chartOpts}/></div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Showback Report</div>
          <button className="btn btn-secondary btn-sm" onClick={exportCsv}>⬇ Export CSV</button>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Team</th><th>Budget</th><th>AWS</th><th>Azure</th><th>GCP</th><th>Total</th><th>vs Budget</th></tr>
          </thead>
          <tbody>
            {items.map(r => {
              const cls = r.vs_budget > 5 ? 'badge-over' : r.vs_budget > 0 ? 'badge-warn' : 'badge-ok';
              const lbl = r.vs_budget > 0 ? `+${r.vs_budget}%` : r.vs_budget === 0 ? 'On budget' : `${r.vs_budget}%`;
              return (
                <tr key={r.id}>
                  <td><strong>{r.team}</strong></td>
                  <td>${r.budget_amount.toLocaleString()}</td>
                  <td>${r.aws.toLocaleString()}</td>
                  <td>${r.azure.toLocaleString()}</td>
                  <td>${r.gcp.toLocaleString()}</td>
                  <td><strong>${r.total.toLocaleString()}</strong></td>
                  <td><span className={`badge ${cls}`}>{lbl}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
