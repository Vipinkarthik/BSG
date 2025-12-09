import React from 'react';
import { format } from 'date-fns';
import { Camera, User, Clock, MapPin, CheckCircle2, AlertOctagon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDetection } from '@/context/DetectionContext';
import { cn } from '@/lib/utils';

export function DetectionGallery() {
  const { detections, acknowledgeDetection } = useDetection();

  if (detections.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center">
        <AlertOctagon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-display font-semibold text-foreground mb-2">
          No Detections Yet
        </h3>
        <p className="text-sm text-muted-foreground">
          Suspicious person detections will appear here when they occur.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
        <User className="w-4 h-4 text-primary" />
        Detection Gallery
        <Badge variant="destructive" className="ml-auto">
          {detections.filter(d => !d.acknowledged).length} New
        </Badge>
      </h3>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {detections.map(detection => (
          <div
            key={detection.id}
            className={cn(
              "relative rounded-lg border p-3 transition-all hover-lift cursor-pointer",
              detection.acknowledged
                ? "bg-secondary/30 border-border"
                : "bg-destructive/10 border-destructive/50"
            )}
          >
            <div className="flex gap-3">
              {/* Snapshot */}
              <div className="w-20 h-20 rounded-md overflow-hidden bg-muted flex-shrink-0 border border-border">
                <img
                  src={detection.snapshotUrl}
                  alt="Detection snapshot"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-sm font-display font-semibold text-foreground">
                      {detection.personDetails?.name || 'Unknown Person'}
                    </h4>
                    {detection.personDetails?.confidence && (
                      <span className="text-xs text-muted-foreground">
                        {(detection.personDetails.confidence * 100).toFixed(0)}% confidence
                      </span>
                    )}
                  </div>
                  <Badge 
                    variant={detection.severity === 'critical' ? 'destructive' : 'secondary'}
                    className="text-[10px]"
                  >
                    {detection.severity.toUpperCase()}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Camera className="w-3 h-3" />
                    <span>{detection.cameraName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{detection.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{format(detection.timestamp, 'MMM d, yyyy HH:mm:ss')}</span>
                  </div>
                </div>

                {/* Person Features */}
                {detection.personDetails?.features && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {detection.personDetails.features.map((feature, idx) => (
                      <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Acknowledge Button */}
            {!detection.acknowledged && (
              <Button
                size="sm"
                variant="default"
                className="w-full mt-3 bg-success hover:bg-success/90 text-success-foreground"
                onClick={() => acknowledgeDetection(detection.id)}
              >
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Mark as Handled
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
