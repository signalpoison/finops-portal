const express = require('express');
const router  = express.Router();
const { getDb } = require('../db');

router.get('/', (req, res) => {
  const { period = 'mtd' } = req.query;
  const db = getDb();

  const budgets     = db.budgets;
  const totalBudget = budgets.reduce((s, b) => s + b.budget_amount, 0);
  const totalSpent  = budgets.reduce((s, b) => s + b.spent, 0);

  const recos    = db.recommendations.filter(r => r.status === 'active');
  const savings  = recos.reduce((s, r) => s + r.saving_per_month, 0);
  const anomalies = db.anomalies
    .filter(a => a.status === 'active')
    .sort((a, b) => b.excess_cost - a.excess_cost);

  const slice = periodSlice(db.cost_data, period);

  const aws   = slice.reduce((s, r) => s + r.aws,   0);
  const azure = slice.reduce((s, r) => s + r.azure, 0);
  const gcp   = slice.reduce((s, r) => s + r.gcp,   0);
  const total = aws + azure + gcp;

  const services = [
    { rank:1, label:'EC2 Instances',  cloud:'AWS',   cost:62140 },
    { rank:2, label:'Azure VMs',      cloud:'Azure', cost:41220 },
    { rank:3, label:'S3 Storage',     cloud:'AWS',   cost:28390 },
    { rank:4, label:'Azure SQL DB',   cloud:'Azure', cost:19870 },
    { rank:5, label:'BigQuery',       cloud:'GCP',   cost:18340 },
    { rank:6, label:'RDS',            cloud:'AWS',   cost:14200 },
    { rank:7, label:'GKE Clusters',   cloud:'GCP',   cost:12880 },
    { rank:8, label:'CloudFront CDN', cloud:'AWS',   cost: 9420 },
  ].map(s => ({ ...s, pct: +((s.cost / 284712) * 100).toFixed(1) }));

  res.json({
    kpis: {
      totalSpend: +total.toFixed(0),
      totalBudget: +totalBudget.toFixed(0),
      budgetUtilization: +((totalSpent / totalBudget) * 100).toFixed(1),
      potentialSavings: +savings.toFixed(0),
      activeRecos: recos.length,
      efficiencyScore: 68,
      forecastMonthEnd: 381500,
      unitCost: 1.24,
    },
    cloudBreakdown: [
      { cloud:'AWS',   spend: +aws.toFixed(0),   pct: total ? +((aws/total)*100).toFixed(1) : 0,   change: 6.1  },
      { cloud:'Azure', spend: +azure.toFixed(0), pct: total ? +((azure/total)*100).toFixed(1) : 0, change: 3.4  },
      { cloud:'GCP',   spend: +gcp.toFixed(0),   pct: total ? +((gcp/total)*100).toFixed(1) : 0,   change: 21.8 },
    ],
    trendData: {
      labels: slice.map(r => fmtDate(r.date)),
      aws:   slice.map(r => r.aws),
      azure: slice.map(r => r.azure),
      gcp:   slice.map(r => r.gcp),
    },
    topServices: services,
    activeAnomalies: anomalies,
  });
});

function periodSlice(rows, period) {
  const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  if (period === 'mtd') return sorted.filter(r => r.date >= '2026-05-01');
  return sorted;
}

function fmtDate(d) {
  const [, m, day] = d.split('-');
  const months = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[+m]} ${+day}`;
}

module.exports = router;
