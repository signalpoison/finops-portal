import React, { useState, useEffect, useCallback } from 'react';
import Modal from './Modal';
import { api } from '../api';

const CLOUD_ICONS = { AWS:'☁', Azure:'🔷', GCP:'🌐' };
const EMPTY_FORM  = { name:'', cloud:'AWS', accountId:'', subscriptionId:'', projectId:'' };

function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div style={{position:'fixed',bottom:32,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'var(--surface2)',border:'1px solid var(--accent2)',color:'var(--accent2)',borderRadius:8,padding:'10px 20px',fontSize:'.82rem'}}>{msg}</div>;
}

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [thresholds, setThresholds] = useState({ alert_threshold:'80', forecast_warning:'90', anomaly_email:'' });
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast]   = useState(null);

  const load = useCallback(() => api.getSettings().then(s => {
    setSettings(s);
    setThresholds({ alert_threshold: s.alert_threshold||'80', forecast_warning: s.forecast_warning||'90', anomaly_email: s.anomaly_email||'' });
  }).catch(console.error), []);
  useEffect(() => { load(); }, [load]);

  async function saveThresholds() {
    setSaving(true);
    try { await api.saveSettings(thresholds); setToast('Settings saved!'); }
    catch { /* ignore */ }
    finally { setSaving(false); }
  }

  async function addAccount() {
    setSaving(true);
    try {
      await api.addAccount(form);
      await load(); setModal(false); setForm(EMPTY_FORM);
      setToast('Account connected!');
    } catch { /* ignore */ }
    finally { setSaving(false); }
  }

  async function removeAccount(id) {
    try { await api.deleteAccount(id); await load(); setToast('Account removed'); }
    catch { /* ignore */ }
  }

  if (!settings) return <div className="loading-wrap"><div className="spinner"/></div>;
  const accounts = settings.accounts || [];

  return (
    <>
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}

      {/* Cloud Accounts */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Cloud Account Connections</div>
          <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>+ Connect Account</button>
        </div>
        <table className="data-table">
          <thead><tr><th>Name</th><th>Cloud</th><th>Account / Subscription / Project</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {accounts.map(a => (
              <tr key={a.id}>
                <td><strong>{a.name}</strong></td>
                <td><span style={{color:a.cloud==='AWS'?'var(--aws)':a.cloud==='Azure'?'var(--azure)':'var(--gcp)',fontWeight:600}}>{CLOUD_ICONS[a.cloud]} {a.cloud}</span></td>
                <td style={{fontFamily:'monospace',fontSize:'.78rem',color:'var(--muted)'}}>{a.accountId||a.subscriptionId||a.projectId}</td>
                <td><span className="badge badge-ok">● Connected</span></td>
                <td><button className="btn btn-danger btn-sm" onClick={() => removeAccount(a.id)}>Disconnect</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Alert Thresholds */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Alert Thresholds</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16,marginBottom:16}}>
          <div className="form-group" style={{margin:0}}>
            <label className="form-label">Budget Alert Threshold (%)</label>
            <input className="form-input" type="number" min="1" max="100" value={thresholds.alert_threshold}
              onChange={e => setThresholds(t=>({...t,alert_threshold:e.target.value}))} />
            <div style={{fontSize:'.7rem',color:'var(--muted)',marginTop:4}}>Alert when budget utilization exceeds this %</div>
          </div>
          <div className="form-group" style={{margin:0}}>
            <label className="form-label">Forecast Warning Threshold (%)</label>
            <input className="form-input" type="number" min="1" max="150" value={thresholds.forecast_warning}
              onChange={e => setThresholds(t=>({...t,forecast_warning:e.target.value}))} />
            <div style={{fontSize:'.7rem',color:'var(--muted)',marginTop:4}}>Warn when forecast exceeds this % of budget</div>
          </div>
          <div className="form-group" style={{margin:0}}>
            <label className="form-label">Alert Email</label>
            <input className="form-input" type="email" placeholder="finops@company.com" value={thresholds.anomaly_email}
              onChange={e => setThresholds(t=>({...t,anomaly_email:e.target.value}))} />
            <div style={{fontSize:'.7rem',color:'var(--muted)',marginTop:4}}>Receives anomaly and budget alerts</div>
          </div>
        </div>
        <button className="btn btn-primary" onClick={saveThresholds} disabled={saving}>{saving?'Saving…':'Save Settings'}</button>
      </div>

      {/* Add account modal */}
      {modal && (
        <Modal
          title="Connect Cloud Account"
          onClose={() => setModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={addAccount} disabled={saving}>{saving?'Connecting…':'Connect'}</button>
          </>}
        >
          <div className="form-group">
            <label className="form-label">Account Name *</label>
            <input className="form-input" placeholder="e.g. AWS Production" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
          </div>
          <div className="form-group">
            <label className="form-label">Cloud Provider *</label>
            <select className="form-select" value={form.cloud} onChange={e => setForm(f=>({...f,cloud:e.target.value}))}>
              <option>AWS</option><option>Azure</option><option>GCP</option>
            </select>
          </div>
          {form.cloud === 'AWS'   && <div className="form-group"><label className="form-label">AWS Account ID</label><input className="form-input" placeholder="123456789012" value={form.accountId} onChange={e => setForm(f=>({...f,accountId:e.target.value}))} /></div>}
          {form.cloud === 'Azure' && <div className="form-group"><label className="form-label">Subscription ID</label><input className="form-input" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value={form.subscriptionId} onChange={e => setForm(f=>({...f,subscriptionId:e.target.value}))} /></div>}
          {form.cloud === 'GCP'   && <div className="form-group"><label className="form-label">Project ID</label><input className="form-input" placeholder="my-project-123" value={form.projectId} onChange={e => setForm(f=>({...f,projectId:e.target.value}))} /></div>}
        </Modal>
      )}
    </>
  );
}
