import React, { useState, useEffect, useCallback } from 'react';
import KpiCard from './KpiCard';
import Modal   from './Modal';
import { api } from '../api';

const CLOUDS = ['AWS', 'Azure', 'GCP', 'All'];
const EMPTY_FORM = { name:'', cloud:'AWS', budget_amount:'', spent:'' };

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div style={{position:'fixed',bottom:32,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'var(--surface2)',border:`1px solid ${type==='success'?'var(--accent2)':'var(--danger)'}`,color:type==='success'?'var(--accent2)':'var(--danger)',borderRadius:8,padding:'10px 20px',fontSize:'.82rem',boxShadow:'0 4px 20px rgba(0,0,0,.4)'}}>{msg}</div>;
}

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [modal, setModal]     = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected]= useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState(null);

  const load = useCallback(() => api.getBudgets().then(setBudgets).catch(console.error), []);
  useEffect(() => { load(); }, [load]);

  const totalBudget = budgets.reduce((s,b) => s + b.budget_amount, 0);
  const totalSpent  = budgets.reduce((s,b) => s + b.spent, 0);
  const overBudget  = budgets.filter(b => b.spent > b.budget_amount).length;

  function openAdd()  { setForm(EMPTY_FORM); setModal('add'); }
  function openEdit(b){ setForm({ name:b.name, cloud:b.cloud, budget_amount:b.budget_amount, spent:b.spent }); setSelected(b); setModal('edit'); }
  function openDel(b) { setSelected(b); setModal('delete'); }
  function closeModal(){ setModal(null); setSelected(null); }

  async function handleSave() {
    if (!form.name || !form.budget_amount) return;
    setSaving(true);
    try {
      if (modal === 'add') await api.createBudget({ ...form, budget_amount: +form.budget_amount, spent: +(form.spent||0) });
      else                  await api.updateBudget(selected.id, { ...form, budget_amount: +form.budget_amount, spent: +form.spent });
      await load();
      closeModal();
      setToast({ msg: modal==='add' ? 'Budget created!' : 'Budget updated!', type:'success' });
    } catch { setToast({ msg:'Failed to save budget', type:'error' }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await api.deleteBudget(selected.id);
      await load();
      closeModal();
      setToast({ msg:'Budget deleted', type:'success' });
    } catch { setToast({ msg:'Failed to delete', type:'error' }); }
    finally { setSaving(false); }
  }

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      <div className="kpi-grid">
        <KpiCard label="Total Monthly Budget" value={`$${totalBudget.toLocaleString()}`} sub="Approved FY2026 allocation" />
        <KpiCard label="Consumed MTD"  value={`$${totalSpent.toLocaleString()}`}  delta={`${((totalSpent/totalBudget)*100).toFixed(1)}% of budget used`} deltaUp valueColor="var(--warn)" />
        <KpiCard label="Remaining"     value={`$${(totalBudget-totalSpent).toLocaleString()}`} sub="21 days left in May" valueColor="var(--accent2)" />
        <KpiCard label="Over Budget"   value={String(overBudget)} sub="Accounts / teams" valueColor="var(--danger)" />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Budget Tracker — May 2026</div>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ New Budget</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Budget Name</th><th>Cloud</th><th>Period</th>
              <th>Allocated</th><th>Spent</th><th>Progress</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {budgets.map(b => {
              const pct     = Math.min(Math.round((b.spent/b.budget_amount)*100), 999);
              const status  = pct > 100 ? ['badge-over','Over Budget'] : pct > 80 ? ['badge-warn','At Risk'] : ['badge-ok','On Track'];
              const barClr  = pct > 100 ? 'var(--danger)' : pct > 80 ? 'var(--warn)' : 'var(--accent2)';
              return (
                <tr key={b.id}>
                  <td><strong>{b.name}</strong></td>
                  <td><span style={{fontSize:'.72rem',color:'var(--muted)'}}>{b.cloud}</span></td>
                  <td>{b.period}</td>
                  <td>${b.budget_amount.toLocaleString()}</td>
                  <td>${b.spent.toLocaleString()}</td>
                  <td style={{width:160}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div className="progress-bar" style={{flex:1}}>
                        <div className="progress-fill" style={{width:`${Math.min(pct,100)}%`,background:barClr}}/>
                      </div>
                      <span style={{fontSize:'.7rem',color:'var(--muted)',width:34,textAlign:'right'}}>{pct}%</span>
                    </div>
                  </td>
                  <td><span className={`badge ${status[0]}`}>{status[1]}</span></td>
                  <td>
                    <div style={{display:'flex',gap:6}}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>Edit</button>
                      <button className="btn btn-danger btn-sm"    onClick={() => openDel(b)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal
          title={modal === 'add' ? 'New Budget' : 'Edit Budget'}
          onClose={closeModal}
          footer={<>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </>}
        >
          <div className="form-group">
            <label className="form-label">Budget Name *</label>
            <input className="form-input" placeholder="e.g. Production — AWS" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Cloud *</label>
              <select className="form-select" value={form.cloud} onChange={e => setForm(f=>({...f,cloud:e.target.value}))}>
                {CLOUDS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Budget ($) *</label>
              <input className="form-input" type="number" placeholder="50000" value={form.budget_amount} onChange={e => setForm(f=>({...f,budget_amount:e.target.value}))} />
            </div>
          </div>
          {modal === 'edit' && (
            <div className="form-group">
              <label className="form-label">Current Spend ($)</label>
              <input className="form-input" type="number" value={form.spent} onChange={e => setForm(f=>({...f,spent:e.target.value}))} />
            </div>
          )}
        </Modal>
      )}

      {/* Delete confirm */}
      {modal === 'delete' && (
        <Modal
          title="Delete Budget"
          onClose={closeModal}
          footer={<>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>{saving ? 'Deleting…' : 'Delete'}</button>
          </>}
        >
          <p style={{fontSize:'.85rem',color:'var(--muted)'}}>
            Are you sure you want to delete <strong style={{color:'var(--text)'}}>{selected?.name}</strong>?
            This cannot be undone.
          </p>
        </Modal>
      )}
    </>
  );
}
