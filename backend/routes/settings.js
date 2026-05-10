const express = require('express');
const router  = express.Router();
const { getDb, saveDb, uuidv4 } = require('../db');

router.get('/', (req, res) => {
  const db = getDb();
  res.json(db.settings);
});

router.put('/', (req, res) => {
  const db = getDb();
  Object.assign(db.settings, req.body);
  saveDb(db);
  res.json({ success: true });
});

router.post('/accounts', (req, res) => {
  const { name, cloud, accountId, subscriptionId, projectId } = req.body;
  const db         = getDb();
  const newAccount = { id: uuidv4(), name, cloud, accountId, subscriptionId, projectId, status: 'connected' };
  db.settings.accounts = db.settings.accounts || [];
  db.settings.accounts.push(newAccount);
  saveDb(db);
  res.json(newAccount);
});

router.delete('/accounts/:id', (req, res) => {
  const db = getDb();
  db.settings.accounts = (db.settings.accounts || []).filter(a => a.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

module.exports = router;
