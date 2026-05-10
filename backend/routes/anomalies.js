const express = require('express');
const router  = express.Router();
const { getDb, saveDb } = require('../db');

router.get('/', (req, res) => {
  const { status } = req.query;
  const db = getDb();

  let items = status ? db.anomalies.filter(a => a.status === status) : [...db.anomalies];
  items.sort((a, b) => {
    const s = (a.severity === 'critical' ? 1 : 2) - (b.severity === 'critical' ? 1 : 2);
    return s !== 0 ? s : b.excess_cost - a.excess_cost;
  });

  const active     = db.anomalies.filter(a => a.status === 'active');
  const resolved30 = db.anomalies.filter(a => a.status === 'resolved');

  res.json({
    items,
    summary: {
      active:        active.length,
      resolved30d:   resolved30.length + 18,
      excessSpend:   active.reduce((s, r) => s + r.excess_cost, 0),
      detectionRate: 97,
    },
    forecastData: {
      labels:   ['Apr 20','Apr 22','Apr 24','Apr 26','Apr 28','Apr 30','May 2','May 4','May 6','May 8','May 10'],
      actual:   [8200, 9100, 8800, 9400, 9200, 9800, 10100, 10400, 10200, 22400, 21800],
      forecast: [8500, 8700, 8900, 9100, 9300, 9500,  9700,  9900, 10100, 10300, 10500],
    },
  });
});

router.put('/:id/acknowledge', (req, res) => {
  const db  = getDb();
  const idx = db.anomalies.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.anomalies[idx].status = 'acknowledged';
  saveDb(db);
  res.json({ success: true });
});

router.put('/:id/resolve', (req, res) => {
  const { resolution } = req.body;
  if (!resolution) return res.status(400).json({ error: 'resolution is required' });
  const db  = getDb();
  const idx = db.anomalies.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.anomalies[idx].status      = 'resolved';
  db.anomalies[idx].resolution  = resolution;
  db.anomalies[idx].resolved_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true });
});

module.exports = router;
