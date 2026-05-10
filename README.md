# 🔴 Red Armour — Multicloud FinOps Portal

> A full-stack cloud financial operations (FinOps) management platform for AWS, Azure, and GCP — built with React, Node.js, and an AI-powered chatbot.

![Dashboard](screenshots/01-dashboard.png)

---

## ✨ Features

| Module | Description |
|---|---|
| 📊 **Dashboard** | Real-time KPIs, cloud spend trends, anomaly alerts, top services |
| 💰 **Cost Explorer** | Stacked cost breakdown by cloud, service, team, or region |
| 🎯 **Budget Tracker** | Full CRUD budgets with progress bars and alert thresholds |
| 💡 **Recommendations** | Prioritised savings opportunities — apply or dismiss with one click |
| 🚨 **Anomaly Detection** | Spike detection with root-cause analysis, acknowledge & resolve flow |
| 🗑 **Waste Finder** | Idle, unattached, and oversized resource identification |
| 👥 **Cost Allocation** | Showback report by team with CSV export |
| ⚙️ **Settings** | Cloud account management and alert configuration |
| 🤖 **FinOps AI Chatbot** | Rule-based AI assistant backed by live portal data |

---

## 📸 Screenshots

### Dashboard
> Real-time KPIs, multi-cloud spend trend, doughnut breakdown, top services by cost, and active anomaly alerts.

![Dashboard](screenshots/01-dashboard.png)

---

### Cost Explorer
> Stacked bar chart with switchable grouping — by cloud provider, service, team, or region. Tag coverage and regional heatmap included.

![Cost Explorer](screenshots/02-cost-explorer.png)

---

### Budget Tracker
> Track budgets per cloud/team with live utilisation bars. Add, edit, or delete budgets through a clean modal interface.

![Budgets](screenshots/03-budgets.png)

---

### Savings Recommendations
> $47,000+/mo in identified savings, ranked by priority. Filter by cloud provider. Apply or dismiss each recommendation.

![Recommendations](screenshots/04-recommendations.png)

---

### Anomaly Detection
> Automatic cost spike detection with severity ratings, root-cause explanations, and a resolution workflow.

![Anomalies](screenshots/05-anomalies.png)

---

### Waste Finder
> Identifies idle compute, unattached volumes/disks, and orphaned resources across all three clouds.

![Waste Finder](screenshots/06-waste-finder.png)

---

### Cost Allocation
> Team showback report with per-cloud breakdown, budget variance, and one-click CSV export.

![Allocation](screenshots/07-allocation.png)

---

### Settings
> Manage connected cloud accounts (AWS, Azure, GCP) and configure alert thresholds and notification email.

![Settings](screenshots/08-settings.png)

---

### FinOps AI Chatbot
> Ask natural language questions about your cloud spend. Backed by live portal data — costs, anomalies, budgets, recommendations, and more.

![Chatbot](screenshots/09-chatbot.png)

---

## 🏗 Architecture

```
finops-portal/
├── backend/                  # Node.js + Express REST API
│   ├── server.js             # Entry point — mounts 9 routes
│   ├── db.js                 # JSON file store (getDb / saveDb)
│   └── routes/
│       ├── dashboard.js      # KPIs, trends, cloud breakdown
│       ├── costs.js          # Cost explorer with groupBy support
│       ├── budgets.js        # Full CRUD
│       ├── recommendations.js
│       ├── anomalies.js      # Acknowledge + resolve workflow
│       ├── waste.js          # Terminate waste items
│       ├── allocation.js     # Showback + CSV export
│       ├── settings.js       # Cloud accounts + thresholds
│       └── chat.js           # AI chatbot — 14 intent patterns
│
└── frontend/                 # React 18 + Vite
    └── src/
        ├── api.js            # All fetch helpers
        ├── App.jsx           # Client-side router
        ├── index.css         # Dark theme design system
        └── components/       # One component per page
```

## 🛠 Tech Stack

**Frontend**
- [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- [Chart.js 4](https://www.chartjs.org/) via `react-chartjs-2` — Line, Bar, Doughnut charts
- CSS custom properties dark theme

**Backend**
- [Node.js](https://nodejs.org/) + [Express 4](https://expressjs.com/)
- JSON file persistence (zero native dependencies)
- [uuid](https://www.npmjs.com/package/uuid) for ID generation

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone https://github.com/signalpoison/finops-portal.git
cd finops-portal

# Install all dependencies (root + backend + frontend)
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### Run

```bash
npm run dev
```

This starts both servers concurrently:

| Server | URL |
|---|---|
| Frontend (Vite/React) | http://localhost:5173 |
| Backend (Express API) | http://localhost:3001 |

> The JSON data store (`backend/finops-data.json`) is seeded automatically on first run with realistic Red Armour demo data.

---

## 💬 FinOps AI Chatbot

The built-in chatbot understands 14 intent patterns and responds with live data from the portal:

| Ask | Gets |
|---|---|
| *"What's our spend this month?"* | MTD cost breakdown by cloud |
| *"What anomalies are active?"* | Live anomaly list with excess cost |
| *"Top savings opportunities"* | Top 5 recommendations with $ savings |
| *"Which team is over budget?"* | Live showback with budget variance |
| *"What is FinOps?"* | FinOps framework explanation |
| *"Show waste analysis"* | Idle/unattached resource summary |

---

## ☁️ Cloud Coverage

| Cloud | Color | Services Tracked |
|---|---|---|
| **AWS** | 🟠 Orange | EC2, RDS, S3, EBS, CloudFront, NAT Gateway, Lambda |
| **Azure** | 🔵 Blue | Virtual Machines, SQL Database, AKS, Blob Storage, Managed Disks |
| **GCP** | 🟢 Green | BigQuery, GKE, Compute Engine, Cloud Storage, Cloud SQL |

---

## 📊 Demo Data Highlights

- **$284,712** MTD spend across 3 clouds
- **3 active anomalies** including a +340% BigQuery spike
- **12 savings recommendations** worth **$47,170/mo**
- **7 budgets** across teams and cloud providers
- **8 waste items** totalling **$34,050/mo** in recoverable spend
- **5 team allocations** with showback reporting

---

## 🔌 MCP Server (Bonus)

A companion Python MCP server (`../finops-mcp/`) exposes 4 deterministic FinOps tools to Claude:

```python
analyze_cost()      # Spend by cloud / service / team
detect_waste()      # Idle, unattached, oversized resources  
get_idle_score()    # 0–100 idleness score per resource
project_savings()   # Savings projection by category
```

The engine runs the numbers — Claude narrates the results.

---

## 📄 License

MIT — free to use for demos, learning, and portfolio projects.

---

<div align="center">
  <strong>Built by <a href="https://github.com/signalpoison">Kenneth @ Red Armour</a></strong><br/>
  <em>FinOps Lead · Multicloud Cost Engineering</em>
</div>
