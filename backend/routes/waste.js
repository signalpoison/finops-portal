const express = require('express');
const router  = express.Router();
const { getDb, saveDb } = require('../db');

router.get('/', (req, res) => {
  const db    = getDb();
  const items = db.waste_items
    .filter(r => r.status === 'active')
    .sort((a, b) => b.monthly_cost - a.monthly_cost);
  const total = items.reduce((s, r) => s + r.monthly_cost, 0);

  res.json({
    items,
    summary: {
      totalWaste:      +total.toFixed(0),
      idleResources:   items.filter(r => r.label.startsWith('Idle')).reduce((s, r) => s + r.item_count, 0),
      idleCost:        items.filter(r => r.label.startsWith('Idle')).reduce((s, r) => s + r.monthly_cost, 0),
      unattachedCost:  items.filter(r => r.label.startsWith('Unattached')).reduce((s, r) => s + r.monthly_cost, 0),
      oversizedCount:  items.find(r => r.label.includes('Oversized'))?.item_count   ?? 0,
      oversizedCost:   items.find(r => r.label.includes('Oversized'))?.monthly_cost ?? 0,
      snapshotCost:    items.find(r => r.label.includes('snapshots'))?.monthly_cost ?? 0,
    },
  });
});

router.delete('/:id', (req, res) => {
  const db  = getDb();
  const idx = db.waste_items.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const saved = db.waste_items[idx].monthly_cost;
  db.waste_items[idx].status = 'terminated';
  saveDb(db);
  res.json({ success: true, savedPerMonth: saved });
});

module.exports = router;
