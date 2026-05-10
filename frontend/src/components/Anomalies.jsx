import React, { useState, useEffect, useCallback } from 'react';
import { Line } from 'react-chartjs-2';
import KpiCard from './KpiCard';
import Modal   from './Modal';
import { api } from '../api';

const FONT = { family:"-apple-system,'Segoe UI',sans-serif", size:11 };
const GRID = 'rgba(48,54,61,0.8)';

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div style={{position:'fixed',bottom:32,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'var(--surface2)',border:`1px solid ${type==='success'?'var(--accent2)':'var(--danger)'}`,color:type==='success'?'var(--accent2)':'var(--danger)',borderRadius:8,padding:'10px 20px',fontSize:'.82rem'}}>{msg}</div>;
}

export default function Anomalies() {
  const [data, setData]   = useState(null);
  const [modal, setModal] = useState(null);
  const [selected, setSel]= useState(null);
  const [resolution, setResolution] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast]   = useState(null);

  const load = useCallback(() => api.getAnomalies().then(setData).catch(console.error), []);
  useEffect(() => { load(); }, [load]);

  async function acknowledge(id) {
    try { await api.acknowledgeAnomaly(id); await load(); setToast({ msg:'Anomaly acknowledged', type:'success' }); }
    catch { setToast({ msg:'Failed', type:'error' }); }
  }

  async function resolve() {
    if (!resolution.trim()) return;
    setSaving(true);
    try {
      await api.resolveAnomaly(selected.id, { resolution });
      await load(); setModal(null); setSel(null); setResolution('');
      setToast({ msg:'Anomaly resolved — great work!', type:'success' });
    } catch { setToast({ msg:'Failed to resolve', type:'error' }); }
    finally { setSaving(false); }
  }

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;

  const { items, summary, forecastData } = data;
  const active = items.filter(i => i.status === 'active');

  const chartData = {
    labels: forecastData.labels,
    datasets: [
      { label:'Actual',   data:forecastData.actual,   borderColor:'#58a6ff', tension:.3, fill:false, pointRadius:3 },
      { label:'Forecast', data:forecastData.forecast, borderColor:'#8b949e', borderDash:[5,5], tension:.3, fill:false, pointRadius:0 },
    ],
  };
  const chartOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#8b949e', font:FONT, boxWidth:10 } } },
    scales:{
      x:{ ticks:{ color:'#8b949e', font:FONT }, grid:{ color:GRID } },
      y:{ ticks:{ color:'#8b949e', font:FONT, callback:v=>'$'+(v/1000).toFixed(0)+'k' }, grid:{ color:GRID } },
    },
  };

  const sevColor = { critical:'var(--danger)', warning:'var(--warn)', acknowledged:'var(--muted)' };

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      <div className="kpi-grid">
        <KpiCard label="Active Anomalies"  value={String(summary.active)}              valueColor="var(--danger)" />
        <KpiCard label="Resolved (30d)"    value={String(summary.resolved30d)}          valueColor="var(--accent2)" />
        <KpiCard label="Excess Spend (Active)" value={`$${summary.excessSpend.toLocaleString()}`} valueColor="var(--warn)" />
        <KpiCard label="ML Detection Rate" value={`${summary.detectionRate}%`} sub="Avg detection: 1.8 hrs" />
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Daily Total Spend vs Forecast</div></div>
        <div className="chart-wrap" style={{height:220,marginBottom:18}}><Line data={chartData} options={chartOpts}/></div>

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h3>No anomalies detected</h3>
            <p>All spend is within expected ranges.</p>
          </div>
        ) : items.map(a => (
          <div key={a.id} className="anomaly-row">
            <div className="anomaly-dot" style={{background:sevColor[a.status==='active'?a.severity:a.status]||'var(--muted)'}}/>
            <div className="anomaly-info">
              <div className="anomaly-service">
                {a.service} — {a.team}
                <span className={`badge badge-${a.severity==='critical'?'over':'warn'}`} style={{marginLeft:8,textTransform:'capitalize'}}>{a.status}</span>
              </div>
              <div className="anomaly-detail">
                Detected: {new Date(a.detected_at).toLocaleString()} · Duration: {a.duration_label} · Excess: ${a.excess_cost.toLocaleString()}
              </div>
              <div className="anomaly-detail" style={{marginTop:4,lineHeight:1.5}}>
                <strong>Root cause:</strong> {a.root_cause}
              </div>
              {a.resolution && (
                <div className="anomaly-detail" style={{marginTop:4,color:'var(--accent2)'}}>
                  ✓ Resolution: {a.resolution}
                </div>
              )}
            </div>
            <div className="anomaly-actions">
              {a.status === 'active' && <>
                <button className="btn btn-secondary btn-sm" onClick={() => acknowledge(a.id)}>Acknowledge</button>
                <button className="btn btn-danger btn-sm"    onClick={() => { setSel(a); setModal('resolve'); }}>Resolve</button>
              </>}
              {a.status === 'acknowledged' && (
                <button className="btn btn-danger btn-sm" onClick={() => { setSel(a); setModal('resolve'); }}>Resolve</button>
              )}
              {a.status === 'resolved' && <span className="badge badge-ok">Resolved</span>}
            </div>
          </div>
        ))}
      </div>

      {modal === 'resolve' && selected && (
        <Modal
          title={`Resolve: ${selected.service}`}
          onClose={() => { setModal(null); setSel(null); setResolution(''); }}
          footer={<>
            <button className="btn btn-secondary" onClick={() => { setModal(null); setSel(null); }}>Cancel</button>
            <button className="btn btn-success" onClick={resolve} disabled={saving || !resolution.trim()}>
              {saving ? 'Resolving…' : '✓ Mark Resolved'}
            </button>
          </>}
        >
          <div style={{background:'var(--surface2)',borderRadius:8,padding:'12px 14px',marginBottom:14,fontSize:'.82rem',lineHeight:1.6}}>
            <strong>Root cause:</strong> {selected.root_cause}
          </div>
          <div className="form-group">
            <label className="form-label">Resolution Notes *</label>
            <textarea
              className="form-textarea"
              placeholder="Describe what was done to fix this anomaly…"
              value={resolution}
              onChange={e => setResolution(e.target.value)}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
