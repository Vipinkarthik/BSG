import React, { useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { FileText } from 'lucide-react';
import { ReportsTable } from '@/components/ReportsTable';
import { ReportsCharts } from '@/components/ReportsCharts';

const Reports = () => {
  // Function to handle data export
  const handleExportData = useCallback(() => {
    const data = [
      // Replace this with the actual data log
      { id: 1, incident: 'Unauthorized access', timestamp: '2025-12-09 10:00:00' },
      { id: 2, incident: 'Suspicious activity', timestamp: '2025-12-09 11:00:00' },
    ];

    const csvContent = [
      Object.keys(data[0]).join(','), // Add headers
      ...data.map(row => Object.values(row).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'incident_reports.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  return (
    <>
      <Helmet>
        <title>Reports - Command Center</title>
        <meta name="description" content="View incident reports, analytics, and statistics from the surveillance command center." />
      </Helmet>

      <div className="space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Incident Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Detailed incident summaries and analytics
          </p>
        </header>

        <button
          onClick={handleExportData}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          Export Data Log
        </button>

        <ReportsTable />
        <ReportsCharts />
      </div>
    </>
  );
};

export default Reports;
