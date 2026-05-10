const express = require('express');
const router  = express.Router();
const { getDb, saveDb } = require('../db');

const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

router.get('/', (req, res) => {
  const { cloud = 'all', status = 'active' } = req.query;
  const db = getDb();

  let items = db.recommendations.filter(r => r.status === status);
  if (cloud !== 'all') items = items.filter(r => r.cloud === cloud);
  items.sort((a, b) => {
    const p = (PRIORITY_ORDER[a.priority] || 9) - (PRIORITY_ORDER[b.priority] || 9);
    return p !== 0 ? p : b.saving_per_month - a.saving_per_month;
  });

  const activeAll    = db.recommendations.filter(r => r.status === 'active');
  const totalSavings = activeAll.reduce((s, r) => s + r.saving_per_month, 0);

  res.json({
    items,
    summary: {
      total:            activeAll.length,
      totalSavings:     +totalSavings.toFixed(0),
      high:             activeAll.filter(r => r.priority === 'high').length,
      quickWins:        activeAll.filter(r => r.priority === 'low').length,
      implementedYtd:   89400,
      implementedCount: 23,
    },
  });
});

router.put('/:id', (req, res) => {
  const { status } = req.body;
  if (!['active', 'applied', 'dismissed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const db  = getDb();
  const idx = db.recommendations.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.recommendations[idx].status = status;
  saveDb(db);
  res.json({ success: true, status });
});

module.exports = router;
