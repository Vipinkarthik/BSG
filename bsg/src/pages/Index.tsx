import React, { useCallback, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { LiveTimestamp } from '@/components/LiveTimestamp';
import { CameraFeed } from '@/components/CameraFeed';
import { CameraSelector } from '@/components/CameraSelector';
import { DetectionGallery } from '@/components/DetectionGallery';
import { useDetection } from '@/context/DetectionContext';
import { Video, Eye, Shield, Activity } from 'lucide-react';

const Dashboard = () => {
  const { activeCameras, setActiveCameras, alerts, detections, cameras } = useDetection();

  const handleCameraToggle = useCallback((cameraId: string) => {
    setActiveCameras(prev => {
      if (prev.includes(cameraId)) {
        return prev.filter(id => id !== cameraId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, cameraId];
    });
  }, [setActiveCameras]);

  const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged).length;
  const activeDetections = detections.filter(d => !d.acknowledged).length;
  const activeCameraCount = cameras.filter(c => c.status === 'active').length;

  // Function to get video input devices and assign them to specific ports
  const getCameraAssignments = async () => {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter((device) => device.kind === 'videoinput');

    // Assign cameras to specific ports
    const assignments = {
      cam1: videoDevices[0]?.deviceId || null, // Webcam
      cam2: videoDevices[1]?.deviceId || null, // Port 1
      cam3: videoDevices[2]?.deviceId || null, // Port 2
    };

    return assignments;
  };

  useEffect(() => {
    async function initializeCameras() {
      const assignments = await getCameraAssignments();

      // Automatically activate cameras
      setActiveCameras([assignments.cam1, assignments.cam2, assignments.cam3].filter(Boolean));
    }

    initializeCameras();
  }, [setActiveCameras]);

  return (
    <>
      <Helmet>
        <title>Command Center - Live Surveillance Dashboard</title>
        <meta name="description" content="Real-time security monitoring command center with live camera feeds, suspicious person detection, and automated alerting." />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              Live Surveillance
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time monitoring with AI-powered detection
            </p>
          </div>
          <LiveTimestamp />
        </header>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-xl p-4 hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Video className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{activeCameraCount}</p>
                <p className="text-xs text-muted-foreground">Active Cameras</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-destructive/20 flex items-center justify-center">
                <Eye className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{activeDetections}</p>
                <p className="text-xs text-muted-foreground">Active Detections</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 hover-lift">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                unacknowledgedAlerts > 0 ? 'bg-destructive/20 animate-pulse' : 'bg-success/20'
              }`}>
                <Activity className={`w-5 h-5 ${unacknowledgedAlerts > 0 ? 'text-destructive' : 'text-success'}`} />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{unacknowledgedAlerts}</p>
                <p className="text-xs text-muted-foreground">Pending Alerts</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{detections.length}</p>
                <p className="text-xs text-muted-foreground">Total Detections</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Camera Feeds - 3 columns */}
          <div className="xl:col-span-3 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
                <Video className="w-5 h-5 text-primary" />
                Live Camera Feeds
                <span className="text-sm text-muted-foreground font-normal">
                  ({activeCameras.length}/3 active)
                </span>
              </h2>
            </div>

            {activeCameras.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-12 text-center">
                <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                  No Active Feeds
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Select up to 3 cameras from the panel on the right to start monitoring. 
                  Click "Test Detection" on any feed to simulate suspicious person detection.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {['cam1', 'cam2', 'cam3'].map((cam, index) => (
                  <CameraFeed
                    key={cam}
                    cameraId={cam}
                    onClose={() => handleCameraToggle(cam)}
                  />
                ))}
              </div>
            )}

            {/* Detection Gallery */}
            <DetectionGallery />
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            <CameraSelector onSelectCamera={handleCameraToggle} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
