import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, X, AlertTriangle, Eye, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { useDetection } from '@/context/DetectionContext';
import { useFacialRecognition } from '@/hooks/useFacialRecognition';
import { cn } from '@/lib/utils';

interface CameraFeedProps {
  cameraId: string;
  onClose: () => void;
}

export function CameraFeed({ cameraId, onClose }: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastDetection, setLastDetection] = useState<any>(null);

  const { getCameraById, addDetection } = useDetection();
  const { detectFace, isProcessing } = useFacialRecognition();

  const camera = getCameraById(cameraId);

  // -------------------------------------------------------
  // Update Time Every Second
  // -------------------------------------------------------
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------
  // Start Camera Stream
  // -------------------------------------------------------
  useEffect(() => {
    async function startStream() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsStreaming(true);
        }
      } catch (err) {
        console.error("Camera access error:", err);
      }
    }
    startStream();

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(t => t.stop());
      }
    };
  }, []);

  // -------------------------------------------------------
  // Capture Frame from Video
  // -------------------------------------------------------
  const captureSnapshot = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.8);
  }, []);

  // -------------------------------------------------------
  // Draw Bounding Box Overlay
  // -------------------------------------------------------
  const drawBox = (color: string) => {
    if (!overlayRef.current || !videoRef.current) return;

    const ctx = overlayRef.current.getContext("2d");
    if (!ctx) return;

    const w = overlayRef.current.width;
    const h = overlayRef.current.height;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;

    ctx.strokeRect(80, 40, w - 160, h - 80); // box around face
  };

  // -------------------------------------------------------
  // Auto Detect Face every 1.5 seconds
  // -------------------------------------------------------
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(async () => {
      const snapshot = captureSnapshot();
      if (!snapshot) return;

      const detectedPerson = await detectFace(snapshot);

      setLastDetection(detectedPerson);
      addDetection(cameraId, snapshot, detectedPerson);

      // UI Bounding Box Color
      detectedPerson ? drawBox("green") : drawBox("red");
    }, 1500);

    return () => clearInterval(interval);
  }, [isStreaming, captureSnapshot]);

  if (!camera) return null;

  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden bg-card border-2 transition-all duration-300",
        lastDetection ? "border-green-500" : "border-red-500"
      )}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-background/90 to-transparent">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-primary" />
          <span className="text-sm font-display font-semibold text-foreground">{camera.name}</span>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-destructive/20 text-destructive text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 camera-live-indicator" />
            LIVE
          </span>
        </div>

        <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-destructive/20" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Video */}
      <div className="relative aspect-video bg-muted">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ transform: "scaleX(-1)" }}
        />

        {/* Hidden canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Overlay canvas */}
        <canvas
          ref={overlayRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          width={640}
          height={480}
        />

        {/* Processing */}
        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/40">
            <Eye className="w-8 h-8 text-primary animate-pulse" />
            <span className="ml-2 text-sm font-medium text-primary">Analyzing...</span>
          </div>
        )}

        {/* Detection Popup */}
        {lastDetection && (
          <div className="absolute top-16 left-3 bg-green-600 text-white p-2 rounded-md text-xs shadow-lg">
            <div>Name: {lastDetection.name}</div>
            <div>Confidence: {lastDetection.confidence}</div>
          </div>
        )}

        {!lastDetection && (
          <div className="absolute top-16 left-3 bg-red-600 text-white p-2 rounded-md text-xs shadow-lg">
            <div>Unknown Person</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 bg-card border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-muted-foreground">Location</span>
            <span className="text-sm font-medium text-foreground block">{camera.location}</span>
          </div>

          <div className="text-right">
            <span className="text-xs text-muted-foreground">Timestamp</span>
            <span className="text-sm font-medium text-primary block">{format(currentTime, "HH:mm:ss")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
