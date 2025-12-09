import React from 'react';
import { Helmet } from 'react-helmet';
import { Settings as SettingsIcon } from 'lucide-react';
import { SettingsPanel } from '@/components/SettingsPanel';

const Settings = () => {
  return (
    <>
      <Helmet>
        <title>Settings - Command Center</title>
        <meta name="description" content="Configure camera locations, alert preferences, and system settings for the surveillance command center." />
      </Helmet>

      <div className="space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-primary" />
            System Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure cameras, alerts, and system preferences
          </p>
        </header>

        <SettingsPanel />
      </div>
    </>
  );
};

export default Settings;
