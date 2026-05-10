import React, { useState, useEffect, useCallback } from 'react';
import KpiCard from './KpiCard';
import Modal   from './Modal';
import { api } from '../api';

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div style={{position:'fixed',bottom:32,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'var(--surface2)',border:`1px solid ${type==='success'?'var(--accent2)':'var(--danger)'}`,color:type==='success'?'var(--accent2)':'var(--danger)',borderRadius:8,padding:'10px 20px',fontSize:'.82rem'}}>{msg}</div>;
}

export default function Recommendations() {
  const [data, setData]     = useState(null);
  const [cloud, setCloud]   = useState('all');
  const [selected, setSel]  = useState(null);
  const [toast, setToast]   = useState(null);
  const CLOUDS = ['all','AWS','Azure','GCP'];

  const load = useCallback(() => api.getRecommendations(cloud).then(setData).catch(console.error), [cloud]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id, status) {
    try {
      await api.updateRecoStatus(id, status);
      await load();
      setToast({ msg: status==='applied' ? '✓ Marked as applied — savings recorded!' : 'Dismissed', type: status==='applied'?'success':'success' });
    } catch { setToast({ msg:'Failed to update', type:'error' }); }
  }

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;
  const { items, summary } = data;
  const priorityColor = { high:'var(--danger)', medium:'var(--warn)', low:'var(--accent)' };

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      <div className="kpi-grid">
        <KpiCard label="Total Opportunity"      value={`$${summary.totalSavings.toLocaleString()}/mo`} sub={`Across ${summary.total} recommendations`} valueColor="var(--accent2)" />
        <KpiCard label="High Priority"          value={String(summary.high)} sub="Immediate action required" valueColor="var(--danger)" />
        <KpiCard label="Quick Wins (Low Effort)"value={String(summary.quickWins)} sub="Low-effort, easy to ship" />
        <KpiCard label="Savings Realized YTD"   value={`$${summary.implementedYtd.toLocaleString()}`} sub={`From ${summary.implementedCount} completed actions`} valueColor="var(--accent2)" />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Optimization Recommendations</div>
          <div className="tabs">
            {CLOUDS.map(c => (
              <button key={c} className={`tab${cloud===c?' active':''}`} onClick={() => setCloud(c)}>
                {c === 'all' ? `All (${summary.total})` : c}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>No active recommendations</h3>
            <p>All optimization opportunities for this filter have been applied or dismissed.</p>
          </div>
        ) : (
          <div className="reco-list">
            {items.map(r => (
              <div key={r.id} className={`reco-item ${r.priority}`}>
                <div className="reco-icon">{r.icon}</div>
                <div style={{flex:1}}>
                  <div className="reco-title">{r.title}</div>
                  <div className="reco-desc">{r.description}</div>
                  <div className="reco-meta">
                    <span className="reco-saving">💰 Save {r.saving_label}</span>
                    <span className="reco-cloud">{r.cloud}</span>
                    <span className="reco-cloud" style={{color:priorityColor[r.priority],textTransform:'capitalize'}}>{r.priority} priority</span>
                  </div>
                </div>
                <div style={{display:'flex',gap:6,flexShrink:0,alignItems:'center'}}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setSel(r)}>Review</button>
                  <button className="btn btn-success btn-sm"   onClick={() => setStatus(r.id,'applied')}>✓ Apply</button>
                  <button className="btn btn-secondary btn-sm" style={{color:'var(--muted)'}} onClick={() => setStatus(r.id,'dismissed')}>Dismiss</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <Modal
          title="Recommendation Detail"
          size="modal-lg"
          onClose={() => setSel(null)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setSel(null)}>Close</button>
            <button className="btn btn-danger btn-sm"  onClick={() => { setStatus(selected.id,'dismissed'); setSel(null); }}>Dismiss</button>
            <button className="btn btn-success"   onClick={() => { setStatus(selected.id,'applied'); setSel(null); }}>✓ Mark as Applied</button>
          </>}
        >
          <div style={{display:'flex',alignItems:'flex-start',gap:12,marginBottom:16}}>
            <span style={{fontSize:'1.5rem'}}>{selected.icon}</span>
            <div>
              <div style={{fontWeight:700,fontSize:'.95rem',marginBottom:6}}>{selected.title}</div>
              <div style={{display:'flex',gap:10}}>
                <span className={`badge badge-${selected.priority==='high'?'over':selected.priority==='medium'?'warn':'info'}`} style={{textTransform:'capitalize'}}>{selected.priority} priority</span>
                <span className="badge badge-info">{selected.cloud}</span>
              </div>
            </div>
          </div>
          <div style={{background:'var(--surface2)',borderRadius:8,padding:'12px 14px',marginBottom:14}}>
            <div style={{fontSize:'.72rem',color:'var(--muted)',marginBottom:4}}>ANALYSIS</div>
            <div style={{fontSize:'.85rem',lineHeight:1.6}}>{selected.description}</div>
          </div>
          <div style={{background:'rgba(63,185,80,.08)',border:'1px solid rgba(63,185,80,.25)',borderRadius:8,padding:'12px 14px',display:'flex',alignItems:'center',gap:12}}>
            <span style={{fontSize:'1.4rem'}}>💰</span>
            <div>
              <div style={{fontSize:'.72rem',color:'var(--muted)'}}>MONTHLY SAVINGS</div>
              <div style={{fontSize:'1.4rem',fontWeight:700,color:'var(--accent2)'}}>{selected.saving_label}</div>
              <div style={{fontSize:'.72rem',color:'var(--muted)'}}>≈ ${(selected.saving_per_month*12).toLocaleString()}/yr annualized</div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
