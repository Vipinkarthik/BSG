import React from 'react';
import { Camera, CircleDot, AlertTriangle, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDetection } from '@/context/DetectionContext';
import { cn } from '@/lib/utils';

interface CameraSelectorProps {
  onSelectCamera: (cameraId: string) => void;
  maxCameras?: number;
}

export function CameraSelector({ onSelectCamera, maxCameras = 3 }: CameraSelectorProps) {
  const { cameras, activeCameras } = useDetection();

  const activeCount = activeCameras.length;
  const canAddMore = activeCount < maxCameras;

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2">
          <Camera className="w-4 h-4 text-primary" />
          Available Cameras
        </h3>
        <span className="text-xs font-display text-muted-foreground">
          {activeCount}/{maxCameras} Active
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {cameras.map(camera => {
          const isActive = activeCameras.includes(camera.id);
          const isAlert = camera.status === 'alert';
          const isInactive = camera.status === 'inactive';

          return (
            <Button
              key={camera.id}
              variant={isActive ? "default" : "outline"}
              size="sm"
              className={cn(
                "justify-start text-left h-auto py-2 px-3 transition-all",
                isActive && "bg-primary text-primary-foreground",
                isAlert && !isActive && "border-destructive text-destructive animate-pulse",
                isInactive && "opacity-50 cursor-not-allowed"
              )}
              disabled={(!canAddMore && !isActive) || isInactive}
              onClick={() => onSelectCamera(camera.id)}
            >
              <div className="flex items-center gap-2 w-full">
                {isAlert ? (
                  <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                ) : isActive ? (
                  <CircleDot className="w-3 h-3 flex-shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 flex-shrink-0" />
                )}
                <div className="flex flex-col overflow-hidden">
                  <span className="text-xs font-semibold truncate">{camera.name}</span>
                  <span className="text-[10px] opacity-70 truncate">{camera.location}</span>
                </div>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
