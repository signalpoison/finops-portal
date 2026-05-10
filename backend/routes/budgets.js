const express = require('express');
const router  = express.Router();
const { getDb, saveDb, uuidv4 } = require('../db');

router.get('/', (req, res) => {
  const db = getDb();
  res.json(db.budgets);
});

router.post('/', (req, res) => {
  const { name, cloud, period = 'Monthly', budget_amount, spent = 0 } = req.body;
  if (!name || !cloud || !budget_amount) return res.status(400).json({ error: 'name, cloud, budget_amount required' });
  const db  = getDb();
  const rec = { id: uuidv4(), name, cloud, period, budget_amount: +budget_amount, spent: +spent };
  db.budgets.push(rec);
  saveDb(db);
  res.json(rec);
});

router.put('/:id', (req, res) => {
  const db  = getDb();
  const idx = db.budgets.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const { name, cloud, period, budget_amount, spent } = req.body;
  const existing = db.budgets[idx];
  db.budgets[idx] = {
    ...existing,
    name:          name          ?? existing.name,
    cloud:         cloud         ?? existing.cloud,
    period:        period        ?? existing.period,
    budget_amount: budget_amount != null ? +budget_amount : existing.budget_amount,
    spent:         spent         != null ? +spent         : existing.spent,
  };
  saveDb(db);
  res.json(db.budgets[idx]);
});

router.delete('/:id', (req, res) => {
  const db  = getDb();
  const idx = db.budgets.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.budgets.splice(idx, 1);
  saveDb(db);
  res.json({ success: true });
});

module.exports = router;
