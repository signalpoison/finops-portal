const BASE = '/api';
const json = r => { if (!r.ok) throw new Error(r.statusText); return r.json(); };
const h = { 'Content-Type': 'application/json' };

export const api = {
  getDashboard:   (period)         => fetch(`${BASE}/dashboard?period=${period}`).then(json),
  getCosts:       (period, groupBy)=> fetch(`${BASE}/costs?period=${period}&groupBy=${groupBy}`).then(json),

  getBudgets:     ()               => fetch(`${BASE}/budgets`).then(json),
  createBudget:   (data)           => fetch(`${BASE}/budgets`, { method:'POST', headers:h, body:JSON.stringify(data) }).then(json),
  updateBudget:   (id, data)       => fetch(`${BASE}/budgets/${id}`, { method:'PUT', headers:h, body:JSON.stringify(data) }).then(json),
  deleteBudget:   (id)             => fetch(`${BASE}/budgets/${id}`, { method:'DELETE' }).then(json),

  getRecommendations: (cloud, status) => fetch(`${BASE}/recommendations?cloud=${cloud}&status=${status||'active'}`).then(json),
  updateRecoStatus:   (id, status)    => fetch(`${BASE}/recommendations/${id}`, { method:'PUT', headers:h, body:JSON.stringify({status}) }).then(json),

  getAnomalies:      ()     => fetch(`${BASE}/anomalies`).then(json),
  acknowledgeAnomaly:(id)   => fetch(`${BASE}/anomalies/${id}/acknowledge`, { method:'PUT' }).then(json),
  resolveAnomaly:    (id,d) => fetch(`${BASE}/anomalies/${id}/resolve`, { method:'PUT', headers:h, body:JSON.stringify(d) }).then(json),

  getWaste:       ()   => fetch(`${BASE}/waste`).then(json),
  terminateWaste: (id) => fetch(`${BASE}/waste/${id}`, { method:'DELETE' }).then(json),

  getAllocation:        () => fetch(`${BASE}/allocation`).then(json),
  exportAllocationCsv: () => fetch(`${BASE}/allocation/export`).then(r => r.blob()),

  getSettings:   ()    => fetch(`${BASE}/settings`).then(json),
  saveSettings:  (data)=> fetch(`${BASE}/settings`, { method:'PUT', headers:h, body:JSON.stringify(data) }).then(json),
  addAccount:    (data)=> fetch(`${BASE}/settings/accounts`, { method:'POST', headers:h, body:JSON.stringify(data) }).then(json),
  deleteAccount: (id)  => fetch(`${BASE}/settings/accounts/${id}`, { method:'DELETE' }).then(json),

  chat: (message, history) => fetch(`${BASE}/chat`, { method:'POST', headers:h, body:JSON.stringify({message, history}) }).then(json),
};
