import React from 'react';
import { Helmet } from 'react-helmet';
import { AlertTriangle } from 'lucide-react';
import { AlertsPanel } from '@/components/AlertsPanel';

const Alerts = () => {
  return (
    <>
      <Helmet>
        <title>Alerts - Command Center</title>
        <meta name="description" content="View and manage security alerts from the surveillance command center." />
      </Helmet>

      <div className="space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-destructive" />
            Security Alerts
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and respond to detection alerts
          </p>
        </header>

        <AlertsPanel />
      </div>
    </>
  );
};

export default Alerts;
