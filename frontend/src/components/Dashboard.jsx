import React, { useState, useEffect } from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import KpiCard from './KpiCard';
import { api } from '../api';

const CHART_FONT = { family: "-apple-system,'Segoe UI',sans-serif", size: 11 };
const GRID = 'rgba(48,54,61,0.8)';

export default function Dashboard({ period, onNavigate }) {
  const [data, setData]       = useState(null);
  const [showAlert, setAlert] = useState(true);

  useEffect(() => { api.getDashboard(period).then(setData).catch(console.error); }, [period]);

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;

  const { kpis, cloudBreakdown, trendData, topServices, activeAnomalies } = data;

  const trendChart = {
    labels: trendData.labels,
    datasets: [
      { label:'AWS',   data:trendData.aws,   borderColor:'#ff9900', backgroundColor:'rgba(255,153,0,.08)', tension:.35, fill:true, pointRadius:2 },
      { label:'Azure', data:trendData.azure, borderColor:'#0078d4', backgroundColor:'rgba(0,120,212,.08)', tension:.35, fill:true, pointRadius:2 },
      { label:'GCP',   data:trendData.gcp,   borderColor:'#34a853', backgroundColor:'rgba(52,168,83,.08)', tension:.35, fill:true, pointRadius:2 },
    ],
  };
  const trendOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#8b949e', font:CHART_FONT, boxWidth:10 } }, tooltip:{ mode:'index', intersect:false } },
    scales:{
      x:{ ticks:{ color:'#8b949e', font:CHART_FONT }, grid:{ color:GRID } },
      y:{ ticks:{ color:'#8b949e', font:CHART_FONT, callback:v=>'$'+(v/1000).toFixed(0)+'k' }, grid:{ color:GRID } },
    },
  };

  const donutData = {
    labels: cloudBreakdown.map(c=>`${c.cloud} $${Math.round(c.spend/1000)}k`),
    datasets:[{ data:cloudBreakdown.map(c=>c.spend), backgroundColor:['#ff9900','#0078d4','#34a853'], borderWidth:0, hoverOffset:6 }],
  };
  const donutOpts = {
    responsive:true, maintainAspectRatio:false, cutout:'68%',
    plugins:{ legend:{ position:'bottom', labels:{ color:'#8b949e', font:CHART_FONT, boxWidth:10, padding:14 } } },
  };

  const cloudColors = { AWS:'var(--aws)', Azure:'var(--azure)', GCP:'var(--gcp)' };
  const cloudIcons  = { AWS:'☁', Azure:'🔷', GCP:'🌐' };
  const cloudClass  = { AWS:'aws-strip', Azure:'azure-strip', GCP:'gcp-strip' };

  return (
    <>
      {showAlert && activeAnomalies[0] && (
        <div className="alert-banner">
          🚨 <strong>{activeAnomalies[0].service}</strong> spend spiked{' '}
          <strong>+{activeAnomalies[0].spike_pct}%</strong> in the last{' '}
          {activeAnomalies[0].duration_label} — ${activeAnomalies[0].excess_cost.toLocaleString()} above forecast.{' '}
          <button className="btn btn-sm" style={{background:'rgba(248,81,73,.2)',color:'var(--danger)',border:'1px solid rgba(248,81,73,.4)',marginLeft:8}}
            onClick={() => onNavigate('anomalies')}>View →</button>
          <button className="alert-close" onClick={() => setAlert(false)}>✕</button>
        </div>
      )}

      <div className="kpi-grid">
        <KpiCard label="Total Spend MTD" value={`$${kpis.totalSpend.toLocaleString()}`} delta={`▲ 8.3% vs last month`} deltaUp sub={`Forecast: $${kpis.forecastMonthEnd.toLocaleString()} / mo`} />
        <KpiCard label="Potential Savings" value={`$${kpis.potentialSavings.toLocaleString()}`} delta={`${kpis.activeRecos} active recommendations`} sub="≈ 12.4% of total spend" valueColor="var(--accent2)" />
        <KpiCard label="Budget Utilization" value={`${kpis.budgetUtilization}%`} delta={`$${kpis.totalBudget.toLocaleString()} total budget`} sub="3 accounts over budget" valueColor="var(--warn)" />
        <KpiCard label="Cloud Efficiency Score" value={`${kpis.efficiencyScore} / 100`} delta="▲ 4pt vs last month" sub={`Unit cost: $${kpis.unitCost}/1k reqs`} valueColor="var(--accent)" />
      </div>

      <div className="cloud-strips">
        {cloudBreakdown.map(c => (
          <div key={c.cloud} className={`cloud-strip ${cloudClass[c.cloud]}`}>
            <div className="cloud-icon">{cloudIcons[c.cloud]}</div>
            <div className="cloud-bar-wrap">
              <div style={{display:'flex',justifyContent:'space-between'}}>
                <div>
                  <div className="cloud-name">{c.cloud === 'AWS' ? 'Amazon Web Services' : c.cloud === 'Azure' ? 'Microsoft Azure' : 'Google Cloud Platform'}</div>
                  <div className="cloud-cost" style={{color:cloudColors[c.cloud]}}>${c.spend.toLocaleString()}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="cloud-name">{c.pct}% of total</div>
                  <div style={{fontSize:'.7rem',color:c.change>10?'var(--danger)':'var(--muted)'}}>▲ {c.change}% MoM</div>
                </div>
              </div>
              <div className="cloud-bar-bg"><div className="cloud-bar-fill" style={{width:`${c.pct}%`,background:cloudColors[c.cloud]}}/></div>
            </div>
          </div>
        ))}
      </div>

      <div className="row row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Daily Spend Trend</div>
            <button className="card-action" onClick={() => onNavigate('costs')}>View details →</button>
          </div>
          <div className="chart-wrap" style={{height:200}}><Line data={trendChart} options={trendOpts}/></div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Spend by Cloud</div></div>
          <div className="chart-wrap" style={{height:200}}><Doughnut data={donutData} options={donutOpts}/></div>
        </div>
      </div>

      <div className="row row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Top Services by Cost</div>
            <button className="card-action" onClick={() => onNavigate('costs')}>See all →</button>
          </div>
          <table className="svc-table">
            <tbody>
              {topServices.map(s => (
                <tr key={s.rank}>
                  <td className="svc-rank">{s.rank}</td>
                  <td><span className="svc-dot" style={{background:s.cloud==='AWS'?'var(--aws)':s.cloud==='Azure'?'var(--azure)':'var(--gcp)'}}/>{s.label}</td>
                  <td className="svc-cost">${s.cost.toLocaleString()}</td>
                  <td className="svc-pct">{s.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Cost Anomalies</div>
            <span className="badge badge-over">{activeAnomalies.length} Active</span>
          </div>
          {activeAnomalies.map(a => (
            <div key={a.id} className="anomaly-row" style={{padding:'10px 0'}}>
              <div className="anomaly-dot" style={{background:a.severity==='critical'?'var(--danger)':'var(--warn)'}}/>
              <div className="anomaly-info">
                <div className="anomaly-service" style={{fontSize:'.82rem'}}>{a.service}</div>
                <div className="anomaly-detail">{a.duration_label} · detected today</div>
              </div>
              <span style={{color:a.severity==='critical'?'var(--danger)':'var(--warn)',fontWeight:700,fontSize:'.82rem'}}>+{a.spike_pct}%</span>
            </div>
          ))}
          <div style={{marginTop:14,paddingTop:14,borderTop:'1px solid var(--border)'}}>
            <div style={{fontSize:'.72rem',color:'var(--muted)',marginBottom:8}}>SAVINGS PROGRESS THIS MONTH</div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'.8rem',marginBottom:4}}><span>Applied optimizations</span><span style={{color:'var(--accent2)'}}>$8,240</span></div>
            <div className="progress-bar"><div className="progress-fill" style={{width:'17%',background:'var(--accent2)'}}/></div>
            <div style={{fontSize:'.68rem',color:'var(--muted)',marginTop:4}}>${kpis.potentialSavings.toLocaleString()} total opportunity remaining</div>
          </div>
        </div>
      </div>
    </>
  );
}
