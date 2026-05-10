const express = require('express');
const router  = express.Router();
const { getDb } = require('../db');

router.get('/', (req, res) => {
  const { period = 'mtd', groupBy = 'cloud' } = req.query;
  const db   = getDb();
  const rows = periodSlice(db.cost_data, period);

  const labels = rows.map(r => fmtDate(r.date));

  let datasets;
  if (groupBy === 'cloud') {
    datasets = [
      { label:'AWS',   data: rows.map(r => r.aws),   color:'#ff9900' },
      { label:'Azure', data: rows.map(r => r.azure), color:'#0078d4' },
      { label:'GCP',   data: rows.map(r => r.gcp),   color:'#34a853' },
    ];
  } else if (groupBy === 'service') {
    datasets = [
      { label:'EC2/VMs',    data: rows.map(r => +(r.aws * 0.45).toFixed(0)),            color:'#58a6ff' },
      { label:'Storage',    data: rows.map(r => +(r.aws * 0.20).toFixed(0)),            color:'#3fb950' },
      { label:'Database',   data: rows.map(r => +((r.aws + r.azure)*0.12).toFixed(0)), color:'#f0883e' },
      { label:'Networking', data: rows.map(r => +(r.azure * 0.15).toFixed(0)),          color:'#d2a8ff' },
      { label:'Analytics',  data: rows.map(r => +(r.gcp * 0.55).toFixed(0)),            color:'#ffa657' },
    ];
  } else if (groupBy === 'team') {
    datasets = [
      { label:'Platform Eng',    data: rows.map(r => +((r.aws+r.azure+r.gcp)*0.26).toFixed(0)), color:'#58a6ff' },
      { label:'Data & Analytics',data: rows.map(r => +((r.aws+r.azure+r.gcp)*0.24).toFixed(0)), color:'#3fb950' },
      { label:'Product Backend', data: rows.map(r => +((r.aws+r.azure+r.gcp)*0.22).toFixed(0)), color:'#f0883e' },
      { label:'ML / AI Infra',   data: rows.map(r => +((r.aws+r.azure+r.gcp)*0.19).toFixed(0)), color:'#d2a8ff' },
      { label:'DevOps',          data: rows.map(r => +((r.aws+r.azure+r.gcp)*0.09).toFixed(0)), color:'#ffa657' },
    ];
  } else {
    datasets = [
      { label:'us-east-1',      data: rows.map(r => +(r.aws * 0.55).toFixed(0)),   color:'#ff9900' },
      { label:'eu-west-1',      data: rows.map(r => +(r.azure * 0.55).toFixed(0)), color:'#0078d4' },
      { label:'us-west-2',      data: rows.map(r => +(r.aws * 0.30).toFixed(0)),   color:'#4285f4' },
      { label:'ap-southeast-1', data: rows.map(r => +(r.azure * 0.30).toFixed(0)), color:'#58a6ff' },
    ];
  }

  const aws   = rows.reduce((s, r) => s + r.aws,   0);
  const azure = rows.reduce((s, r) => s + r.azure, 0);
  const gcp   = rows.reduce((s, r) => s + r.gcp,   0);
  const total = aws + azure + gcp;

  res.json({
    labels,
    datasets,
    kpis: {
      total: +total.toFixed(0),
      dailyAvg: rows.length ? +(total / rows.length).toFixed(0) : 0,
      forecastMonthEnd: 381500,
      committedSavings: 31800,
    },
    regions: [
      { label:'us-east-1',      value: 98400 },
      { label:'eu-west-1',      value: 62100 },
      { label:'us-west-2',      value: 48800 },
      { label:'ap-southeast-1', value: 34200 },
      { label:'eu-north-1',     value: 28900 },
      { label:'asia-east-1',    value: 12310 },
    ],
    tagCoverage: [
      { cloud:'AWS',   pct:84, count:1842 },
      { cloud:'Azure', pct:61, count:934  },
      { cloud:'GCP',   pct:57, count:621  },
    ],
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
