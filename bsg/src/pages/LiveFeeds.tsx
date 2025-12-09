import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Video, Camera, CircleDot, Circle } from 'lucide-react';
import { CameraFeed } from '@/components/CameraFeed';
import { LiveTimestamp } from '@/components/LiveTimestamp';
import { Button } from '@/components/ui/button';
import { useDetection } from '@/context/DetectionContext';
import { cn } from '@/lib/utils';

const MAX_CAMERAS = 3;

export default function LiveFeeds() {
  const { cameras, activeCameras, setActiveCameras } = useDetection();

  // Auto-activate first cameras if none active
  useEffect(() => {
    if (activeCameras.length === 0 && cameras.length > 0) {
      setActiveCameras(cameras.slice(0, MAX_CAMERAS).map(c => c.id));
    }
  }, [cameras, activeCameras.length, setActiveCameras]);

  const handleSelectCamera = (cameraId: string) => {
    setActiveCameras(prev => {
      if (prev.includes(cameraId)) return prev.filter(id => id !== cameraId);
      if (prev.length >= MAX_CAMERAS) return [...prev.slice(1), cameraId];
      return [...prev, cameraId];
    });
  };

  const handleCloseCamera = (cameraId: string) => {
    setActiveCameras(prev => prev.filter(id => id !== cameraId));
  };

  return (
    <>
      <Helmet>
        <title>Live Feeds - Command Center</title>
        <meta name="description" content="Monitor live camera feeds with real-time AI detection" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-3">
              <Video className="w-7 h-7 text-primary" />
              Live Feeds
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Multi-camera AI monitoring • {activeCameras.length}/{MAX_CAMERAS} active
            </p>
          </div>
          <LiveTimestamp />
        </div>

        {/* Active Camera Feeds */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <CircleDot className="w-5 h-5 text-destructive animate-pulse" />
              Active Feeds
            </h2>
            <span className="text-xs text-muted-foreground font-display">
              Select up to {MAX_CAMERAS} cameras
            </span>
          </div>

          {activeCameras.length > 0 ? (
            <div className={cn(
              "grid gap-4",
              activeCameras.length === 1 && "grid-cols-1 max-w-2xl mx-auto",
              activeCameras.length === 2 && "grid-cols-2",
              activeCameras.length >= 3 && "grid-cols-3"
            )}>
              {activeCameras.map(camId => (
                <CameraFeed key={camId} cameraId={camId} onClose={() => handleCloseCamera(camId)} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Video className="w-16 h-16 mb-4 opacity-30" />
              <p className="text-lg font-display">No Active Feeds</p>
              <p className="text-sm">Select cameras below to start monitoring</p>
            </div>
          )}
        </div>

        {/* Available Cameras */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <Camera className="w-5 h-5 text-primary" />
              Available Cameras
            </h2>
            <span className="text-xs text-muted-foreground font-display">
              Click to activate/deactivate
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cameras.map(cam => {
              const isActive = activeCameras.includes(cam.id);
              const canAddMore = activeCameras.length < MAX_CAMERAS;

              return (
                <Button
                  key={cam.id}
                  variant={isActive ? "default" : "outline"}
                  className={cn(
                    "h-auto py-4 px-4 flex flex-col items-center gap-2 transition-all",
                    isActive && "bg-primary text-primary-foreground shadow-lg",
                    !isActive && canAddMore && "hover:border-primary hover:text-primary",
                    cam.status === "inactive" && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!isActive && !canAddMore || cam.status === "inactive"}
                  onClick={() => handleSelectCamera(cam.id)}
                >
                  <div className="relative">
                    <Circle className="w-8 h-8" />
                    {isActive && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-card animate-pulse" />
                    )}
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold">{cam.name}</div>
                    <div className="text-[10px] opacity-70 line-clamp-1">{cam.location || "Unknown"}</div>
                  </div>
                  {cam.status === "inactive" && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      Offline
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
