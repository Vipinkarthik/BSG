import React from 'react';
import { format } from 'date-fns';
import { FileText, Camera, MapPin, Clock, Gauge, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useDetection } from '@/context/DetectionContext';
import { cn } from '@/lib/utils';

export function ReportsTable() {
  const { incidents } = useDetection();

  const totalIncidents = incidents.length;
  const avgResponseTime = incidents.length > 0
    ? Math.round(incidents.reduce((sum, inc) => sum + inc.responseTime, 0) / incidents.length)
    : 0;
  const avgAccuracy = incidents.filter(i => i.detectionAccuracy !== null).length > 0
    ? Math.round(
        incidents
          .filter(i => i.detectionAccuracy !== null)
          .reduce((sum, inc) => sum + (inc.detectionAccuracy ?? 0), 0) / 
        incidents.filter(i => i.detectionAccuracy !== null).length * 100
      )
    : null;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Incident Report Summary
        </h2>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 p-4 border-b border-border bg-muted/30">
        <div className="text-center">
          <div className="text-2xl font-display font-bold text-primary">{totalIncidents}</div>
          <div className="text-xs text-muted-foreground">Total Incidents</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-display font-bold text-warning">{avgResponseTime}s</div>
          <div className="text-xs text-muted-foreground">Avg Response Time</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-display font-bold text-success">
            {avgAccuracy !== null ? `${avgAccuracy}%` : 'N/A'}
          </div>
          <div className="text-xs text-muted-foreground">Avg Detection Accuracy</div>
        </div>
      </div>

      {/* Table */}
      {incidents.length === 0 ? (
        <div className="p-8 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No incidents recorded yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  Incident ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <Camera className="w-3 h-3" /> Camera
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Location
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Timestamp
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <Gauge className="w-3 h-3" /> Response Time
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <Target className="w-3 h-3" /> Accuracy
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {incidents.map((incident, index) => (
                <tr 
                  key={incident.id}
                  className={cn(
                    "transition-colors hover:bg-muted/30 cursor-pointer",
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                  )}
                >
                  <td className="px-4 py-3">
                    <span className="text-sm font-display font-medium text-primary">
                      #{incident.id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-foreground">{incident.cameraName}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-foreground truncate max-w-[150px] block">
                      {incident.location}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">
                      {format(incident.timestamp, 'MMM d, HH:mm:ss')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge 
                      variant={incident.responseTime < 30 ? 'default' : incident.responseTime < 60 ? 'secondary' : 'destructive'}
                      className="font-display"
                    >
                      {incident.responseTime}s
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {incident.detectionAccuracy !== null ? (
                      <Badge 
                        variant={incident.detectionAccuracy > 0.8 ? 'default' : 'secondary'}
                        className="font-display"
                      >
                        {(incident.detectionAccuracy * 100).toFixed(0)}%
                      </Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">N/A</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={incident.resolved ? 'outline' : 'destructive'}>
                      {incident.resolved ? 'Resolved' : 'Open'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
