const fs   = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'finops-data.json');

function seed() {
  return {
    budgets: [
      { id:uuidv4(), name:'Production — AWS',    cloud:'AWS',   period:'Monthly', budget_amount:150000, spent:138450 },
      { id:uuidv4(), name:'Production — Azure',  cloud:'Azure', period:'Monthly', budget_amount:100000, spent: 97380 },
      { id:uuidv4(), name:'Analytics — GCP',     cloud:'GCP',   period:'Monthly', budget_amount: 35000, spent: 48882 },
      { id:uuidv4(), name:'Dev / Staging — All', cloud:'All',   period:'Monthly', budget_amount: 40000, spent: 28100 },
      { id:uuidv4(), name:'ML Training Cluster', cloud:'Azure', period:'Monthly', budget_amount: 25000, spent: 18900 },
      { id:uuidv4(), name:'Data Lake (S3/GCS)',  cloud:'AWS',   period:'Monthly', budget_amount: 20000, spent: 14200 },
      { id:uuidv4(), name:'CI/CD Pipeline',      cloud:'All',   period:'Monthly', budget_amount: 15000, spent: 11500 },
    ],
    recommendations: [
      { id:uuidv4(), priority:'high',   icon:'📉', title:'Purchase 3-year Reserved Instances for EC2 baseline',        description:'On-demand baseline is ~$38k/mo in us-east-1. 3-yr RIs offer up to 72% discount vs on-demand.',                                      saving_per_month:14400, saving_label:'$14,400/mo', cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'high',   icon:'🔄', title:'Migrate BigQuery on-demand to flat-rate capacity slots',     description:'Analytics query traffic is consistent (avg 18TB/day). Flat-rate slots eliminate per-TB charges.',                                  saving_per_month: 8200, saving_label:'$8,200/mo',  cloud:'GCP',   status:'active' },
      { id:uuidv4(), priority:'high',   icon:'🖥',  title:'Terminate 14 idle EC2 instances in us-east-1',              description:'Avg CPU <2% over 30 days. These are orphaned dev instances created by the data pipeline team.',                                   saving_per_month: 4320, saving_label:'$4,320/mo',  cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'high',   icon:'💾', title:'Delete 86 unattached EBS volumes',                           description:'Detached 60+ days with no snapshot or read activity. 42 are from terminated instances.',                                          saving_per_month: 2300, saving_label:'$2,300/mo',  cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'medium', icon:'📦', title:'Right-size 23 Azure VMs from B4ms to B2ms',                  description:'CPU p95 <28%, memory p95 <35% over 14 days. Confirmed low-risk by Platform team.',                                               saving_per_month: 9870, saving_label:'$9,870/mo',  cloud:'Azure', status:'active' },
      { id:uuidv4(), priority:'medium', icon:'🔧', title:'Apply Azure Hybrid Benefit to 14 SQL databases',             description:'You hold active SQL Server Enterprise licenses. AHB removes the Azure SQL license surcharge.',                                       saving_per_month: 3100, saving_label:'$3,100/mo',  cloud:'Azure', status:'active' },
      { id:uuidv4(), priority:'medium', icon:'🌐', title:'Enable S3 Intelligent-Tiering on data-archive-* buckets',   description:'Access pattern: 78% of objects not accessed in 30+ days. Intelligent-Tiering saves storage tier charges automatically.',            saving_per_month: 1840, saving_label:'$1,840/mo',  cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'medium', icon:'🗂',  title:'Purge 312 snapshots older than 90 days',                    description:'No restore requests in 6 months. Retention policy allows 90-day deletion. Requires ops approval.',                                  saving_per_month: 1240, saving_label:'$1,240/mo',  cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'low',    icon:'🌍', title:'Consolidate from 3 Azure regions to 2 (retire EU-North)',    description:'EU-North hosts 8 workloads <50 rps. Migrate to EU-West with <8ms latency impact.',                                                 saving_per_month: 1200, saving_label:'$1,200/mo',  cloud:'Azure', status:'active' },
      { id:uuidv4(), priority:'low',    icon:'📊', title:'Enable GCP Committed Use Discounts for GKE node pools',      description:'GKE node pools run stable baseline. 1-year CUD on n2-standard-8 nodes applied automatically.',                                      saving_per_month:  760, saving_label:'$760/mo',    cloud:'GCP',   status:'active' },
      { id:uuidv4(), priority:'low',    icon:'🔁', title:'Enable S3 lifecycle rules on logs-* buckets',                description:'Logs older than 30 days can move to Glacier Instant Retrieval. 90-day delete for audit compliance.',                               saving_per_month:  640, saving_label:'$640/mo',    cloud:'AWS',   status:'active' },
      { id:uuidv4(), priority:'low',    icon:'⚡', title:'Convert GCP GKE to Spot nodes for batch workloads',          description:'ML batch jobs are fault-tolerant. Spot pricing saves 60-91% vs regular nodes.',                                                    saving_per_month:  520, saving_label:'$520/mo',    cloud:'GCP',   status:'active' },
    ],
    anomalies: [
      { id:uuidv4(), service:'GCP BigQuery',      team:'Data & Analytics',    cloud:'GCP',   detected_at:'2026-05-10T02:14:00Z', duration_label:'6 hrs ongoing', excess_cost:12400, severity:'critical', status:'active', root_cause:'Unoptimized ad-hoc queries against raw_events table — full table scans on 4.2 TB dataset, triggered 7× without partition filters. Each scan processed ~30 GB at $5/TB.',          resolution:null, resolved_at:null, spike_pct:340 },
      { id:uuidv4(), service:'AWS NAT Gateway',   team:'Platform Engineering', cloud:'AWS',   detected_at:'2026-05-07T09:00:00Z', duration_label:'3 days',        excess_cost: 8200, severity:'warning',  status:'active', root_cause:'Misconfigured VPC peering route sending internal 10.1.x.x traffic through NAT Gateway instead of direct peer path (pcx-0a1b2c3d).',                                                resolution:null, resolved_at:null, spike_pct: 87 },
      { id:uuidv4(), service:'Azure Data Egress', team:'Data & Analytics',    cloud:'Azure', detected_at:'2026-05-09T14:00:00Z', duration_label:'28 hrs',        excess_cost: 3580, severity:'warning',  status:'active', root_cause:'Large dataset export (840 GB) routed without CDN — should have used Azure CDN for egress cost reduction.',                                                                       resolution:null, resolved_at:null, spike_pct: 52 },
    ],
    cost_data: [
      { date:'2026-04-20', aws:4200, azure:2800, gcp:1200 },
      { date:'2026-04-22', aws:4600, azure:3100, gcp:1300 },
      { date:'2026-04-24', aws:4100, azure:2900, gcp:1100 },
      { date:'2026-04-26', aws:4800, azure:3300, gcp:1400 },
      { date:'2026-04-28', aws:5200, azure:3100, gcp:1200 },
      { date:'2026-04-30', aws:4700, azure:2900, gcp:1600 },
      { date:'2026-05-02', aws:5100, azure:3400, gcp:1400 },
      { date:'2026-05-04', aws:5600, azure:3600, gcp:1500 },
      { date:'2026-05-06', aws:5800, azure:3500, gcp:1800 },
      { date:'2026-05-08', aws:6100, azure:3700, gcp:4200 },
      { date:'2026-05-10', aws:6300, azure:3900, gcp:4400 },
    ],
    waste_items: [
      { id:uuidv4(), label:'Idle EC2 instances (us-east-1)',  cloud:'AWS',   monthly_cost:8200, item_count:14,  status:'active' },
      { id:uuidv4(), label:'Oversized RDS instances',         cloud:'AWS',   monthly_cost:9870, item_count:23,  status:'active' },
      { id:uuidv4(), label:'Idle Azure VMs',                  cloud:'Azure', monthly_cost:5400, item_count:11,  status:'active' },
      { id:uuidv4(), label:'Idle GCP Compute Engine VMs',     cloud:'GCP',   monthly_cost:4740, item_count: 8,  status:'active' },
      { id:uuidv4(), label:'Unattached EBS volumes',          cloud:'AWS',   monthly_cost:2300, item_count:86,  status:'active' },
      { id:uuidv4(), label:'Old snapshots (>90 days)',        cloud:'AWS',   monthly_cost:1240, item_count:312, status:'active' },
      { id:uuidv4(), label:'Unused Elastic IPs',              cloud:'AWS',   monthly_cost: 680, item_count:14,  status:'active' },
      { id:uuidv4(), label:'Unattached Azure Managed Disks',  cloud:'Azure', monthly_cost:1820, item_count:22,  status:'active' },
    ],
    allocation: [
      { id:uuidv4(), team:'Platform Engineering',   budget_amount:70500, aws:42100, azure:18200, gcp:12400 },
      { id:uuidv4(), team:'Data & Analytics',       budget_amount:56600, aws:28600, azure:14100, gcp:24100 },
      { id:uuidv4(), team:'Product Backend',        budget_amount:62000, aws:31200, azure:22400, gcp: 7200 },
      { id:uuidv4(), team:'ML / AI Infrastructure', budget_amount:55000, aws:19400, azure:28600, gcp: 4200 },
      { id:uuidv4(), team:'DevOps / CI-CD',         budget_amount:32400, aws:17150, azure:14080, gcp:  980 },
    ],
    settings: {
      alert_threshold: '80',
      forecast_warning: '90',
      anomaly_email: 'finops@redarmour.com',
      accounts: [
        { id:uuidv4(), name:'AWS Production',   cloud:'AWS',   accountId:      '123456789012',          status:'connected' },
        { id:uuidv4(), name:'AWS Dev/Staging',  cloud:'AWS',   accountId:      '234567890123',          status:'connected' },
        { id:uuidv4(), name:'Azure Enterprise', cloud:'Azure', subscriptionId: 'a1b2c3d4-sub-ent-prod', status:'connected' },
        { id:uuidv4(), name:'GCP Analytics',    cloud:'GCP',   projectId:      'acme-analytics-prod',   status:'connected' },
        { id:uuidv4(), name:'GCP ML Platform',  cloud:'GCP',   projectId:      'acme-ml-platform-01',   status:'connected' },
      ],
    },
  };
}

function getDb() {
  if (!fs.existsSync(DB_PATH)) {
    const data = seed();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return data;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { getDb, saveDb, uuidv4 };
