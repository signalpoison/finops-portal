const express = require('express');
const router  = express.Router();
const { getDb } = require('../db');

const KB = [
  {
    match: /^(hi|hello|hey|good morning|howdy)\b/i,
    respond(db) {
      const recos     = db.recommendations.filter(r => r.status === 'active');
      const anomalies = db.anomalies.filter(a => a.status === 'active');
      const savings   = recos.reduce((s, r) => s + r.saving_per_month, 0);
      return {
        html: `Hey Kenneth! 👋 I'm your <b>FinOps AI</b> assistant.<br><br>Today's snapshot for <b>Red Armour</b> (May 2026):<div class="metric-row"><div class="metric-chip">💸 MTD: <b>$284,712</b></div><div class="metric-chip">⚠ ${anomalies.length} anomalies</div><div class="metric-chip">💡 $${Math.round(savings/1000)}k savings available</div></div>The biggest issue right now is a <span class="r">+340% BigQuery spike</span> from the Data & Analytics team — detected at 02:14 UTC today. What would you like to dig into?`,
        chips: ['What caused the BigQuery spike?', 'Show top savings', 'Which team is over budget?', 'Explain cloud efficiency'],
        navigateTo: null,
      };
    }
  },
  {
    match: /total spend|overall cost|how much|mtd|month to date|monthly cost|spending this month/i,
    respond: () => ({
      html: `Our <b>month-to-date spend is $284,712</b> (10 of 31 days).<br><br><div class="section">By Cloud Provider</div><ul><li><span class="aw">AWS</span>: $138,450 (48.6%) — ▲6.1% MoM</li><li><span class="az">Azure</span>: $97,380 (34.2%) — ▲3.4% MoM</li><li><span class="gc">GCP</span>: $48,882 (17.2%) — <span class="r">▲21.8% MoM ⚠</span></li></ul><hr class="divider"><b>Full-month forecast</b>: <span class="w">$381,500</span> — equal to our approved budget. GCP's spike is what's putting us at risk.<br><br><span class="nav-link" data-page="costs">→ Open Cost Explorer</span>`,
      chips: ['Why is GCP up 21%?', 'What are our top services?', 'Budget status?'],
      navigateTo: null,
    })
  },
  {
    match: /bigquery|bq spike|gcp spike|340%/i,
    respond: () => ({
      html: `This is our <span class="r">most urgent issue right now</span>.<br><br><div class="section">What happened</div>At <b>02:14 UTC today</b>, BigQuery spend jumped <span class="r">+340%</span>. Duration: <b>6 hours ongoing</b>. Excess cost so far: <b>$12,400</b>.<br><br><div class="section">Root cause</div>A new analyst on the <b>Data & Analytics team</b> ran unoptimized ad-hoc queries against the <b>raw_events</b> table — full table scans on a 4.2 TB dataset, triggered 7× without partition filters. Each query: ~30 GB × $5/TB = ~$150.<br><br><div class="section">Recommended actions</div><ul><li>Apply BigQuery flat-rate slots → saves <span class="g">$8,200/mo</span></li><li>Set per-user query cost cap in IAM</li><li>Enforce partition filter on raw_events table</li></ul><span class="nav-link" data-page="anomalies">→ View Anomaly Detail</span>`,
      chips: ['How do BigQuery slots work?', 'Show all GCP recommendations', 'Who owns Data & Analytics budget?'],
      navigateTo: 'anomalies',
    })
  },
  {
    match: /saving|optimiz|reduce cost|opportunity|how much can|potential/i,
    respond(db) {
      const active = db.recommendations.filter(r => r.status === 'active');
      const sorted = [...active].sort((a, b) => b.saving_per_month - a.saving_per_month);
      const top5   = sorted.slice(0, 5);
      const total  = active.reduce((s, r) => s + r.saving_per_month, 0);
      const list   = top5.map(r => `<li>${r.icon} <b>${r.title.substring(0,50)}…</b> — <span class="g">${r.saving_label}</span></li>`).join('');
      return {
        html: `We have <b>$${Math.round(total).toLocaleString()}/mo in identified savings</b>.<br><br><div class="section">Top opportunities</div><ul>${list}</ul><hr class="divider">Acting on the top 4 alone saves <span class="g">$36,890/mo (~$443k/yr)</span>.<br><br><span class="nav-link" data-page="recommendations">→ View all recommendations</span>`,
        chips: ['How do Reserved Instances work?', 'What are quick wins?', 'Show waste analysis'],
        navigateTo: null,
      };
    }
  },
  {
    match: /budget|over budget|budget status|budget alert/i,
    respond(db) {
      const overBudget = db.budgets.filter(b => b.spent > b.budget_amount);
      const atRisk     = db.budgets.filter(b => b.spent <= b.budget_amount && (b.spent / b.budget_amount) > 0.8);
      return {
        html: `We have a <b>$381,500 monthly budget</b>. Current status:<br><br><div class="section">Overall</div><ul><li>Consumed: <span class="w">$284,712</span> (74.6%) — 10 of 31 days</li><li>Remaining: <span class="g">$96,788</span></li></ul><div class="section">Over Budget ⚠</div><ul>${overBudget.map(b=>`<li><span class="r">${b.name}</span>: $${b.spent.toLocaleString()} vs $${b.budget_amount.toLocaleString()} budget</li>`).join('')}</ul><div class="section">At Risk (>80%)</div><ul>${atRisk.map(b=>`<li><span class="w">${b.name}</span>: ${Math.round(b.spent/b.budget_amount*100)}% used</li>`).join('')}</ul><span class="nav-link" data-page="budgets">→ View Budget Tracker</span>`,
        chips: ['Which team is over budget?', 'Show cost by team', 'How do I add a budget alert?'],
        navigateTo: null,
      };
    }
  },
  {
    match: /anomal|spike|unusual|alert|incident|unexpected cost/i,
    respond(db) {
      const items = db.anomalies
        .filter(a => a.status === 'active')
        .sort((a, b) => b.excess_cost - a.excess_cost);
      const list  = items.map(a => `<li><span class="${a.severity==='critical'?'r':'w'}">${a.service}</span> (+${a.spike_pct}%): $${a.excess_cost.toLocaleString()} excess · ${a.duration_label}</li>`).join('');
      const total = items.reduce((s, a) => s + a.excess_cost, 0);
      return {
        html: `There are <b>${items.length} active cost anomalies</b>:<br><ul>${list}</ul><hr class="divider">Total excess: <b>$${total.toLocaleString()}</b><br><br><span class="nav-link" data-page="anomalies">→ Anomaly Detection page</span>`,
        chips: ['BigQuery spike details', 'How does anomaly detection work?', 'What caused NAT Gateway spike?'],
        navigateTo: null,
      };
    }
  },
  {
    match: /waste|idle|unused|unattach|orphan|oversized|right.?siz/i,
    respond(db) {
      const items = db.waste_items
        .filter(r => r.status === 'active')
        .sort((a, b) => b.monthly_cost - a.monthly_cost);
      const total = items.reduce((s, r) => s + r.monthly_cost, 0);
      const list  = items.slice(0, 5).map(r => `<li>${r.label} — <span class="r">$${r.monthly_cost.toLocaleString()}/mo</span></li>`).join('');
      return {
        html: `We identified <b>$${Math.round(total).toLocaleString()}/mo in cloud waste</b>:<br><ul>${list}</ul>Eliminating idle resources alone saves <span class="g">$${Math.round(items.filter(r=>r.label.startsWith('Idle')).reduce((s,r)=>s+r.monthly_cost,0)).toLocaleString()}/mo</span>.<br><br><span class="nav-link" data-page="waste">→ Open Waste Finder</span>`,
        chips: ['How do I safely terminate idle EC2?', 'Show cost allocation', 'Top savings opportunities'],
        navigateTo: null,
      };
    }
  },
  {
    match: /team|allocation|showback|chargeback|who owns|which team|department/i,
    respond(db) {
      const rows = [...db.allocation].sort((a, b) => (b.aws+b.azure+b.gcp) - (a.aws+a.azure+a.gcp));
      const list = rows.map(r => {
        const t  = r.aws + r.azure + r.gcp;
        const vs = ((t - r.budget_amount) / r.budget_amount * 100).toFixed(1);
        const cls = vs > 5 ? 'r' : vs > 0 ? 'w' : 'g';
        return `<li><b>${r.team}</b>: $${t.toLocaleString()} — <span class="${cls}">${vs>0?'+':''}${vs}%</span></li>`;
      }).join('');
      return {
        html: `<b>May 2026 showback by team:</b><br><ul>${list}</ul><hr class="divider"><b>Data & Analytics</b> is the only team significantly over budget (+18%), driven by GCP/BigQuery overuse.<br><br><span class="nav-link" data-page="allocation">→ View Allocation Report</span>`,
        chips: ['What is showback vs chargeback?', 'How do I improve tag coverage?', 'Data & Analytics over budget'],
        navigateTo: null,
      };
    }
  },
  {
    match: /reserved instance|ri |savings plan|commitment|committed discount/i,
    respond: () => ({
      html: `<b>Reserved Instances (RIs)</b> and <b>Savings Plans</b> are commitment-based discounts — you commit to a usage level for 1 or 3 years in exchange for up to <b>72% off on-demand pricing</b>.<br><br><div class="section">Our current situation</div><ul><li>Active Savings Plans + RIs save us <span class="g">$31,800/mo</span></li><li>Opportunity: 3-yr EC2 RIs for baseline (~$38k/mo on-demand in us-east-1) → saves <span class="g">$14,400/mo</span></li><li>GCP CUDs for GKE → saves <span class="g">$760/mo</span></li></ul><div class="section">RI types</div><ul><li><b>Standard RIs</b>: max discount, no flexibility</li><li><b>Convertible RIs</b>: lower discount, can change instance family</li><li><b>Savings Plans</b>: apply across instance types automatically</li></ul>`,
      chips: ['Show top savings', 'What is cloud efficiency?', 'Azure Hybrid Benefit?'],
      navigateTo: null,
    })
  },
  {
    match: /efficiency|unit cost|unit econom|cost per request|performance/i,
    respond: () => ({
      html: `Our <b>Cloud Efficiency Score is 68/100</b>, up 4 points MoM.<br><br><div class="section">Score breakdown</div><ul><li>RI / CUD coverage: <b>61%</b> (target 80%)</li><li>Idle resource rate: <b>12%</b> (target &lt;5%) ⚠</li><li>Tag coverage: <b>71%</b> blended (target 90%) ⚠</li><li>Anomaly resolution: <b>4.2 hrs avg</b> (target &lt;2 hrs)</li></ul><b>Unit cost</b>: $1.24 / 1k API requests — target $1.00 by Q3 2026. Getting RI coverage to 80% + clearing idle resources would push score to ~<span class="g">79/100</span>.`,
      chips: ['How do I improve tag coverage?', 'What is RI coverage?', 'Show waste analysis'],
      navigateTo: null,
    })
  },
  {
    match: /tag|tagging|untagged|tag coverage/i,
    respond: () => ({
      html: `<b>Tag coverage</b> determines how much spend we can attribute to teams/projects.<br><br><div class="section">Current state</div><ul><li><span class="aw">AWS</span>: <span class="g">84%</span> of 1,842 resources tagged</li><li><span class="az">Azure</span>: <span class="w">61%</span> of 934 resources tagged</li><li><span class="gc">GCP</span>: <span class="w">57%</span> of 621 resources tagged</li></ul><b>823 untagged resources = $41,200/mo unallocated spend</b> — this can't be charged back to teams.<br><br><div class="section">Required tags (policy)</div><ul><li><code>team</code> — e.g. platform-engineering</li><li><code>environment</code> — prod / staging / dev</li><li><code>cost-center</code> — e.g. CC-2041</li></ul>Enforcing via AWS SCP / Azure Policy / GCP org constraints is the fix.`,
      chips: ['Show cost allocation', 'Which team has lowest compliance?', 'How do I enforce tags?'],
      navigateTo: null,
    })
  },
  {
    match: /forecast|predict|project|end of month|month end|what will|expected/i,
    respond: () => ({
      html: `Based on 30-day run rate, <b>month-end forecast is $381,500</b> — exactly our budget.<br><br><div class="section">Risk: GCP overage</div>The BigQuery spike (+$12,400 so far, ongoing) will push GCP over its $35k budget by ~<span class="r">$14,000+</span> if unresolved.<br><br><div class="section">Forecast by cloud</div><ul><li><span class="aw">AWS</span>: ~$182k (budget $150k)</li><li><span class="az">Azure</span>: ~$126k (budget $100k)</li><li><span class="gc">GCP</span>: ~$73k (budget $35k) <span class="r">⚠ spike ongoing</span></li></ul>Resolving the BigQuery anomaly is the #1 action to land within budget.`,
      chips: ['What actions reduce GCP forecast?', 'What is our YTD spend?', 'Budget status'],
      navigateTo: null,
    })
  },
  {
    match: /what is finops|finops framework|finops principle|finops phase/i,
    respond: () => ({
      html: `<b>FinOps</b> (Cloud Financial Operations) is the practice of bringing financial accountability to cloud spend — enabling engineering, finance, and business to collaborate on cost decisions.<br><br><div class="section">The 3 FinOps Phases</div><ul><li><b>Inform</b> — Visibility: know what you're spending and who owns it</li><li><b>Optimize</b> — Take action: RIs, right-sizing, waste elimination</li><li><b>Operate</b> — Continuous process: budgets, showbacks, KPIs</li></ul><div class="section">Where Red Armour stands</div>We're in the <span class="g">Optimize phase</span> — strong anomaly detection and allocation, but tag coverage (71%) and RI adoption (61%) need improvement to fully reach <b>Operate</b>.`,
      chips: ['What is our efficiency score?', 'Show optimization actions', 'What is showback vs chargeback?'],
      navigateTo: null,
    })
  },
  {
    match: /help|what can you|capabilities|how to use/i,
    respond: () => ({
      html: `I can answer questions about <b>Red Armour's cloud costs</b> and general <b>FinOps practices</b>. Try:<br><br><ul><li>"What's our total spend this month?"</li><li>"Which team is over budget?"</li><li>"What caused the BigQuery spike?"</li><li>"Show me savings opportunities"</li><li>"Explain Reserved Instances"</li><li>"What is our cloud efficiency score?"</li><li>"What is FinOps?"</li></ul>`,
      chips: ['Total spend this month', 'Top savings', 'Active anomalies', 'Team allocation'],
      navigateTo: null,
    })
  },
];

router.post('/', (req, res) => {
  const { message = '' } = req.body;
  const text = message.trim();
  const db   = getDb();

  for (const rule of KB) {
    if (rule.match.test(text)) {
      return res.json(rule.respond(db));
    }
  }

  res.json({
    html: `I didn't find a specific answer for that. I can help with:<ul><li>Cost breakdowns (AWS / Azure / GCP)</li><li>Budget status and alerts</li><li>Savings recommendations</li><li>Anomalies and waste</li><li>Team allocation (showback)</li><li>FinOps concepts and best practices</li></ul>`,
    chips: ['Total spend?', 'Savings opportunities', 'Active anomalies', 'FinOps explained'],
    navigateTo: null,
  });
});

module.exports = router;
