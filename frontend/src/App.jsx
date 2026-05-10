import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar  from './components/Topbar';
import Chatbot from './components/Chatbot';

import Dashboard       from './components/Dashboard';
import CostExplorer    from './components/CostExplorer';
import Budgets         from './components/Budgets';
import Recommendations from './components/Recommendations';
import Anomalies       from './components/Anomalies';
import WasteFinder     from './components/WasteFinder';
import Allocation      from './components/Allocation';
import Settings        from './components/Settings';

const PAGES = {
  dashboard:       { title: 'Dashboard',         component: Dashboard       },
  costs:           { title: 'Cost Explorer',      component: CostExplorer    },
  budgets:         { title: 'Budgets',            component: Budgets         },
  recommendations: { title: 'Recommendations',    component: Recommendations },
  anomalies:       { title: 'Anomalies',          component: Anomalies       },
  waste:           { title: 'Waste Finder',       component: WasteFinder     },
  allocation:      { title: 'Cost Allocation',    component: Allocation      },
  settings:        { title: 'Settings',           component: Settings        },
};

export default function App() {
  const [page, setPage]     = useState('dashboard');
  const [period, setPeriod] = useState('mtd');

  const { title, component: Page } = PAGES[page] || PAGES.dashboard;

  return (
    <div className="layout">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <div className="main">
        <Topbar title={title} period={period} onPeriod={setPeriod} />
        <div className="content">
          <Page period={period} onNavigate={setPage} />
        </div>
      </div>
      <Chatbot onNavigate={setPage} />
    </div>
  );
}
