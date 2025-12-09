import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Camera, Detection, Alert, Incident, PersonDetails } from '@/types/detection';

interface DetectionContextType {
  cameras: Camera[];
  activeCameras: string[];
  detections: Detection[];
  alerts: Alert[];
  incidents: Incident[];
  setActiveCameras: React.Dispatch<React.SetStateAction<string[]>>;
  addDetection: (cameraId: string, snapshotUrl: string, personDetails: PersonDetails | null) => void;
  acknowledgeAlert: (alertId: string) => void;
  acknowledgeDetection: (detectionId: string) => void;
  getCameraById: (id: string) => Camera | undefined;
}

const DetectionContext = createContext<DetectionContextType | undefined>(undefined);

const initialCameras: Camera[] = [
  { id: 'cam-1', name: 'Camera 01', location: 'Main Entrance - Building A', status: 'active' },
  { id: 'cam-2', name: 'Camera 02', location: 'Parking Lot B - Section 3', status: 'active' },
  { id: 'cam-3', name: 'Camera 03', location: 'Server Room - Floor 2', status: 'active' },
  { id: 'cam-4', name: 'Camera 04', location: 'Warehouse - Loading Bay', status: 'inactive' },
  { id: 'cam-5', name: 'Camera 05', location: 'Reception - Main Lobby', status: 'active' },
  { id: 'cam-6', name: 'Camera 06', location: 'Emergency Exit - Stairwell C', status: 'active' },
];

export function DetectionProvider({ children }: { children: ReactNode }) {
  const [cameras, setCameras] = useState<Camera[]>(initialCameras);
  const [activeCameras, setActiveCameras] = useState<string[]>(['cam-1', 'cam-2', 'cam-3']);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const getCameraById = useCallback((id: string) => {
    return cameras.find(cam => cam.id === id);
  }, [cameras]);

  const addDetection = useCallback((cameraId: string, snapshotUrl: string, personDetails: PersonDetails | null) => {
    const camera = getCameraById(cameraId);
    if (!camera) return;

    const detectionId = `det-${Date.now()}`;
    const alertId = `alert-${Date.now()}`;
    const incidentId = `inc-${Date.now()}`;
    const timestamp = new Date();

    const newDetection: Detection = {
      id: detectionId,
      cameraId,
      cameraName: camera.name,
      location: camera.location,
      timestamp,
      snapshotUrl,
      personDetails,
      acknowledged: false,
      severity: 'critical',
    };

    const newAlert: Alert = {
      id: alertId,
      detectionId,
      cameraId,
      cameraName: camera.name,
      location: camera.location,
      timestamp,
      severity: 'critical',
      message: `Suspicious person detected at ${camera.location}`,
      acknowledged: false,
      snapshotUrl,
      personDetails,
    };

    const newIncident: Incident = {
      id: incidentId,
      alertId,
      cameraId,
      cameraName: camera.name,
      location: camera.location,
      timestamp,
      responseTime: Math.floor(Math.random() * 120) + 10, // Simulated response time
      detectionAccuracy: personDetails?.confidence ?? null,
      resolved: false,
      snapshotUrl,
    };

    // Update camera status to alert
    setCameras(prev => prev.map(cam => 
      cam.id === cameraId ? { ...cam, status: 'alert' as const } : cam
    ));

    setDetections(prev => [newDetection, ...prev]);
    setAlerts(prev => [newAlert, ...prev]);
    setIncidents(prev => [newIncident, ...prev]);
  }, [getCameraById]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));

    // Find the related detection and camera
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      setCameras(prev => prev.map(cam => 
        cam.id === alert.cameraId ? { ...cam, status: 'active' as const } : cam
      ));
    }
  }, [alerts]);

  const acknowledgeDetection = useCallback((detectionId: string) => {
    setDetections(prev => prev.map(det => 
      det.id === detectionId ? { ...det, acknowledged: true } : det
    ));

    // Find related alert and acknowledge it too
    const detection = detections.find(d => d.id === detectionId);
    if (detection) {
      setAlerts(prev => prev.map(alert => 
        alert.detectionId === detectionId ? { ...alert, acknowledged: true } : alert
      ));
      setCameras(prev => prev.map(cam => 
        cam.id === detection.cameraId ? { ...cam, status: 'active' as const } : cam
      ));
    }
  }, [detections]);

  return (
    <DetectionContext.Provider value={{
      cameras,
      activeCameras,
      detections,
      alerts,
      incidents,
      setActiveCameras,
      addDetection,
      acknowledgeAlert,
      acknowledgeDetection,
      getCameraById,
    }}>
      {children}
    </DetectionContext.Provider>
  );
}

export function useDetection() {
  const context = useContext(DetectionContext);
  if (!context) {
    throw new Error('useDetection must be used within a DetectionProvider');
  }
  return context;
}
