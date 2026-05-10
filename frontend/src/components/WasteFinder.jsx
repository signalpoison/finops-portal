import React, { useState, useEffect, useCallback } from 'react';
import { Bar } from 'react-chartjs-2';
import KpiCard from './KpiCard';
import Modal   from './Modal';
import { api } from '../api';

const FONT = { family:"-apple-system,'Segoe UI',sans-serif", size:11 };
const GRID = 'rgba(48,54,61,0.8)';

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div style={{position:'fixed',bottom:32,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'var(--surface2)',border:`1px solid ${type==='success'?'var(--accent2)':'var(--danger)'}`,color:type==='success'?'var(--accent2)':'var(--danger)',borderRadius:8,padding:'10px 20px',fontSize:'.82rem'}}>{msg}</div>;
}

export default function WasteFinder() {
  const [data, setData]   = useState(null);
  const [confirm, setConf]= useState(null);
  const [saving, setSaving]= useState(false);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => api.getWaste().then(setData).catch(console.error), []);
  useEffect(() => { load(); }, [load]);

  async function terminate() {
    setSaving(true);
    try {
      const res = await api.terminateWaste(confirm.id);
      await load();
      setConf(null);
      setToast({ msg:`Terminated! Saving $${res.savedPerMonth.toLocaleString()}/mo`, type:'success' });
    } catch { setToast({ msg:'Failed to terminate', type:'error' }); }
    finally { setSaving(false); }
  }

  if (!data) return <div className="loading-wrap"><div className="spinner"/></div>;

  const { items, summary } = data;
  const cloudColor = { AWS:'var(--aws)', Azure:'var(--azure)', GCP:'var(--gcp)' };

  const chartData = {
    labels: items.map(r => r.label),
    datasets: [{ label:'Monthly Waste ($)', data:items.map(r=>r.monthly_cost), backgroundColor:'rgba(248,81,73,.7)', borderRadius:4 }],
  };
  const chartOpts = {
    responsive:true, maintainAspectRatio:false, indexAxis:'y',
    plugins:{ legend:{ display:false } },
    scales:{
      x:{ ticks:{ color:'#8b949e', font:FONT, callback:v=>'$'+(v/1000).toFixed(1)+'k' }, grid:{ color:GRID } },
      y:{ ticks:{ color:'#8b949e', font:FONT }, grid:{ color:GRID } },
    },
  };

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      <div className="kpi-grid">
        <KpiCard label="Idle Resources"      value={String(summary.idleResources)} sub={`$${summary.idleCost.toLocaleString()}/mo wasteable`} valueColor="var(--danger)" />
        <KpiCard label="Unattached Storage"  value={`$${summary.unattachedCost.toLocaleString()}`} sub="volumes / disks" valueColor="var(--warn)" />
        <KpiCard label="Oversized Instances" value={String(summary.oversizedCount)} sub={`$${summary.oversizedCost.toLocaleString()}/mo potential`} valueColor="var(--warn)" />
        <KpiCard label="Old Snapshots"       value={`$${summary.snapshotCost.toLocaleString()}`} sub="snapshots > 90 days" />
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Waste by Category</div></div>
        <div className="chart-wrap" style={{height:280,marginBottom:18}}><Bar data={chartData} options={chartOpts}/></div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Wasteable Resources</div>
          <span style={{fontSize:'.78rem',color:'var(--muted)'}}>Total: <strong style={{color:'var(--danger)'}}>${ summary.totalWaste.toLocaleString()}/mo</strong></span>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Resource</th><th>Cloud</th><th>Count</th><th>Monthly Waste</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td><strong>{item.label}</strong></td>
                <td><span style={{color:cloudColor[item.cloud]||'var(--muted)',fontWeight:600,fontSize:'.78rem'}}>{item.cloud}</span></td>
                <td>{item.item_count}</td>
                <td style={{color:'var(--danger)',fontWeight:600}}>${item.monthly_cost.toLocaleString()}</td>
                <td><span className="badge badge-over">Active</span></td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => setConf(item)}>Terminate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirm && (
        <Modal
          title="Confirm Termination"
          onClose={() => setConf(null)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setConf(null)}>Cancel</button>
            <button className="btn btn-danger"    onClick={terminate} disabled={saving}>{saving ? 'Terminating…' : 'Yes, Terminate'}</button>
          </>}
        >
          <p style={{fontSize:'.85rem',lineHeight:1.6}}>
            You are about to terminate <strong>{confirm.label}</strong> ({confirm.item_count} resources on {confirm.cloud}).
          </p>
          <div style={{background:'rgba(63,185,80,.08)',border:'1px solid rgba(63,185,80,.25)',borderRadius:8,padding:'10px 14px',marginTop:14,fontSize:'.82rem'}}>
            💰 This will save <strong style={{color:'var(--accent2)'}}>${ confirm.monthly_cost.toLocaleString()}/mo</strong> (${(confirm.monthly_cost*12).toLocaleString()}/yr)
          </div>
        </Modal>
      )}
    </>
  );
}
