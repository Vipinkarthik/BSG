import React, { useState } from 'react';
import { format } from 'date-fns';
import { 
  AlertTriangle, 
  Camera, 
  MapPin, 
  Clock, 
  User, 
  CheckCircle2,
  ChevronRight,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDetection } from '@/context/DetectionContext';
import { Alert as AlertType } from '@/types/detection';
import { cn } from '@/lib/utils';

export function AlertsPanel() {
  const { alerts, acknowledgeAlert } = useDetection();
  const [selectedAlert, setSelectedAlert] = useState<AlertType | null>(null);

  const criticalAlerts = alerts.filter(a => !a.acknowledged);
  const acknowledgedAlerts = alerts.filter(a => a.acknowledged);

  return (
    <div className="space-y-6">
      {/* Critical Alerts */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-destructive/10">
          <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Critical Alerts
            {criticalAlerts.length > 0 && (
              <Badge variant="destructive" className="animate-pulse">
                {criticalAlerts.length} Active
              </Badge>
            )}
          </h2>
        </div>

        {criticalAlerts.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
            <p className="text-muted-foreground">No active critical alerts</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {criticalAlerts.map(alert => (
              <div
                key={alert.id}
                className={cn(
                  "p-4 cursor-pointer transition-all",
                  "hover:bg-muted/50",
                  "border-l-4 border-l-destructive animate-alert-pulse"
                )}
                onClick={() => setSelectedAlert(alert)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="destructive" className="text-[10px]">
                        CRITICAL
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(alert.timestamp, 'HH:mm:ss')}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground mb-2">
                      {alert.message}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Camera className="w-3 h-3" /> {alert.cameraName}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {alert.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-success/20 border-success text-success hover:bg-success hover:text-success-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        acknowledgeAlert(alert.id);
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Acknowledge
                    </Button>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Acknowledged Alerts */}
      {acknowledgedAlerts.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Acknowledged Alerts
              <span className="text-sm text-muted-foreground font-normal">
                ({acknowledgedAlerts.length})
              </span>
            </h2>
          </div>

          <div className="divide-y divide-border max-h-64 overflow-y-auto">
            {acknowledgedAlerts.map(alert => (
              <div
                key={alert.id}
                className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setSelectedAlert(alert)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                    <span className="text-xs text-muted-foreground">
                      {format(alert.timestamp, 'MMM d, yyyy HH:mm:ss')}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alert Detail Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Alert Details
            </DialogTitle>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4">
              {/* Snapshot */}
              <div className="rounded-lg overflow-hidden border border-border">
                <img
                  src={selectedAlert.snapshotUrl}
                  alt="Alert snapshot"
                  className="w-full aspect-video object-cover"
                />
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Camera className="w-3 h-3" /> Camera
                  </span>
                  <p className="text-sm font-medium text-foreground">{selectedAlert.cameraName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Location
                  </span>
                  <p className="text-sm font-medium text-foreground">{selectedAlert.location}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Timestamp
                  </span>
                  <p className="text-sm font-medium text-foreground">
                    {format(selectedAlert.timestamp, 'MMM d, yyyy HH:mm:ss')}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="w-3 h-3" /> Person
                  </span>
                  <p className="text-sm font-medium text-foreground">
                    {selectedAlert.personDetails?.name || 'Unknown'}
                  </p>
                </div>
              </div>

              {/* Person Details */}
              {selectedAlert.personDetails && (
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <h4 className="text-xs font-display font-semibold text-muted-foreground mb-2">
                    FACIAL RECOGNITION DATA
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p>Confidence: {(selectedAlert.personDetails.confidence * 100).toFixed(1)}%</p>
                    {selectedAlert.personDetails.age && (
                      <p>Estimated Age: {selectedAlert.personDetails.age}</p>
                    )}
                    {selectedAlert.personDetails.gender && (
                      <p>Gender: {selectedAlert.personDetails.gender}</p>
                    )}
                    {selectedAlert.personDetails.features && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {selectedAlert.personDetails.features.map((f, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {f}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              {!selectedAlert.acknowledged && (
                <Button
                  className="w-full bg-success hover:bg-success/90 text-success-foreground"
                  onClick={() => {
                    acknowledgeAlert(selectedAlert.id);
                    setSelectedAlert(null);
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Acknowledge Alert
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
