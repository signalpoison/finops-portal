const express = require('express');
const router  = express.Router();
const { getDb } = require('../db');

function withTotals(rows) {
  return [...rows]
    .sort((a, b) => (b.aws + b.azure + b.gcp) - (a.aws + a.azure + a.gcp))
    .map(r => ({
      ...r,
      total:     r.aws + r.azure + r.gcp,
      vs_budget: +(((r.aws + r.azure + r.gcp - r.budget_amount) / r.budget_amount) * 100).toFixed(1),
    }));
}

router.get('/', (req, res) => {
  const db = getDb();
  res.json({ items: withTotals(db.allocation) });
});

router.get('/export', (req, res) => {
  const db    = getDb();
  const rows  = withTotals(db.allocation);
  const lines = ['Team,Budget,AWS,Azure,GCP,Total,vs Budget (%)'];
  rows.forEach(r => {
    lines.push(`"${r.team}",${r.budget_amount},${r.aws},${r.azure},${r.gcp},${r.total},${r.vs_budget}`);
  });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="allocation-may-2026.csv"');
  res.send(lines.join('\n'));
});

module.exports = router;
