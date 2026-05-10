import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import KpiCard from './KpiCard';
import { api } from '../api';

const FONT = { family:"-apple-system,'Segoe UI',sans-serif", size:11 };
const GRID = 'rgba(48,54,61,0.8)';

export default function CostExplorer({ period }) {
  const [data, setData]     = useState(null);
  const [groupBy, setGroupBy] = useState('cloud');
  const TABS = ['cloud','service','team','region'];
  const TAB_LABELS = { cloud:'By Cloud', service:'By Service', team:'By Team', region:'By Region' };

  useEffect(() => { api.getCosts(period, groupBy).then(setData).catch(console.error); }, [period, groupBy]);

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;

  const stackedData = {
    labels: data.labels,
    datasets: data.datasets.map(d => ({ label:d.label, data:d.data, backgroundColor:d.color+'cc', borderRadius:2 })),
  };
  const stackedOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#8b949e', font:FONT, boxWidth:10 } }, tooltip:{ mode:'index' } },
    scales:{
      x:{ stacked:true, ticks:{ color:'#8b949e', font:FONT }, grid:{ color:GRID } },
      y:{ stacked:true, ticks:{ color:'#8b949e', font:FONT, callback:v=>'$'+(v/1000).toFixed(0)+'k' }, grid:{ color:GRID } },
    },
  };

  const regionData = {
    labels: data.regions.map(r=>r.label),
    datasets:[{ data:data.regions.map(r=>r.value), backgroundColor:'rgba(88,166,255,.7)', borderRadius:4 }],
  };
  const regionOpts = {
    responsive:true, maintainAspectRatio:false, indexAxis:'y',
    plugins:{ legend:{ display:false } },
    scales:{
      x:{ ticks:{ color:'#8b949e', font:FONT, callback:v=>'$'+(v/1000).toFixed(0)+'k' }, grid:{ color:GRID } },
      y:{ ticks:{ color:'#8b949e', font:FONT }, grid:{ color:GRID } },
    },
  };

  const { kpis, tagCoverage } = data;

  return (
    <>
      <div className="kpi-grid">
        <KpiCard label="Total MTD"            value={`$${kpis.total.toLocaleString()}`}             delta="▲ 8.3% vs Apr" deltaUp />
        <KpiCard label="Daily Average"        value={`$${kpis.dailyAvg.toLocaleString()}`}          delta="▲ 5.1%" deltaUp />
        <KpiCard label="Projected Month-End"  value={`$${kpis.forecastMonthEnd.toLocaleString()}`}  delta="Based on 30-day run rate" valueColor="var(--warn)" />
        <KpiCard label="Committed Savings"    value={`$${kpis.committedSavings.toLocaleString()}`}  delta="RIs + Savings Plans active" valueColor="var(--accent2)" />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Cost Breakdown Over Time</div>
          <div className="tabs">
            {TABS.map(t => (
              <button key={t} className={`tab${groupBy===t?' active':''}`} onClick={() => setGroupBy(t)}>
                {TAB_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        <div className="chart-wrap" style={{height:260}}><Bar data={stackedData} options={stackedOpts}/></div>
      </div>

      <div className="row row-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Spend by Region</div></div>
          <div className="chart-wrap" style={{height:200}}><Bar data={regionData} options={regionOpts}/></div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Tag Coverage</div></div>
          <div style={{fontSize:'.8rem',color:'var(--muted)',marginBottom:12}}>
            Resources with cost allocation tags — target 90%
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {tagCoverage.map(t => (
              <div key={t.cloud}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'.8rem',marginBottom:4}}>
                  <span>{t.cloud} ({t.count.toLocaleString()} resources)</span>
                  <span style={{color:t.pct>=80?'var(--accent2)':'var(--warn)'}}>{t.pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width:`${t.pct}%`,background:t.cloud==='AWS'?'var(--aws)':t.cloud==='Azure'?'var(--azure)':'var(--gcp)'}}/>
                </div>
              </div>
            ))}
            <div style={{fontSize:'.72rem',color:'var(--muted)',paddingTop:4,borderTop:'1px solid var(--border)'}}>
              ⚠ 823 untagged resources represent $41,200 in unallocated spend
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
