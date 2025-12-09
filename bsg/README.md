# Command Center - Live Surveillance Dashboard

A real-time security monitoring command center with live camera feeds, AI-powered suspicious person detection, automated alerting, and comprehensive reporting.

## Features

### 🎥 Live Camera Feeds
- **Up to 3 simultaneous camera feeds** from webcam or assigned sources
- Real-time timestamp display on each feed
- Location information displayed below each camera
- Live recording indicator with REC badge

### 🔍 Suspicious Person Detection
- **Simulated AI detection** that can be triggered manually or automatically
- When detection occurs:
  - Video frame freezes instantly
  - Snapshot is captured automatically
  - Camera card blinks with red border alert
  - Facial recognition data is extracted (simulated)
  - Alert is generated with critical severity

### 📸 Detection Gallery
- Displays all captured detection snapshots
- Shows person details from facial recognition (name, confidence, features)
- Includes camera name, location, and timestamp
- "Mark as Handled" button to acknowledge detections

### 🚨 Alerts System
- Critical alerts section with blinking red indicators
- Unacknowledged alert count shown in sidebar badge
- Click any alert to view full details including:
  - Captured snapshot
  - Camera and location info
  - Timestamp
  - Person details and facial recognition data
- Acknowledge button to mark alerts as handled

### 📊 Reports & Analytics
- **Incident Summary Table** with columns:
  - Incident ID
  - Camera name
  - Location
  - Timestamp
  - Response time (with color-coded badges)
  - Detection accuracy
  - Status (Open/Resolved)
- **Interactive Charts**:
  - Bar chart: Incidents by camera
  - Line chart: Incidents over time (24-hour timeline)
  - Pie chart: Open vs Resolved status
  - **Clickable Heatmap**: Click any cell to view location details

### ⚙️ Settings
- **Camera Locations**: Click any location to edit
- **Camera Settings**: Resolution, frame rate, night vision, motion detection
- **Alert Preferences**: Sound alerts, email notifications, detection threshold
- **Security Settings**: 2FA, session timeout, audit logging
- **Storage & Retention**: Retention period, compression, cloud backup
- **Network Configuration**: Stream port, SSL encryption, bandwidth limits

## How to Test

### Testing Live Camera Feeds
1. Navigate to the Dashboard
2. Allow webcam access when prompted by your browser
3. Up to 3 cameras will start streaming automatically
4. Click cameras in the "Available Cameras" panel to toggle them on/off

### Triggering Suspicious Person Detection
1. Click the **"Test Detection"** button on any active camera feed
2. The camera will:
   - Freeze the current frame
   - Show "FROZEN" indicator
   - Blink with a red border
   - Capture and process the snapshot
3. After ~5 seconds, the video resumes
4. Detection is added to the gallery below

### Viewing Alerts
1. Navigate to the **Alerts** page via sidebar
2. New detections appear as critical alerts
3. Click any alert to see full details in a modal
4. Click **"Acknowledge"** to mark as handled

### Viewing Reports
1. Navigate to the **Reports** page
2. View the incident summary table
3. Switch between chart types using the tabs
4. Click on **Heatmap** tab and click any cell to see details

### Editing Settings
1. Navigate to the **Settings** page
2. Toggle switches work immediately
3. Click any text/number setting to open the edit dialog
4. Make changes and click **"Save Changes"**

## Technical Implementation

### Architecture
- **React 18** with TypeScript
- **React Router** for navigation
- **Context API** for global state management
- **Tailwind CSS** with custom design system
- **Recharts** for data visualization
- **date-fns** for date formatting

### Key Components
- `DetectionContext`: Global state for cameras, detections, alerts, incidents
- `CameraFeed`: Webcam integration with snapshot capability
- `useFacialRecognition`: Simulated facial recognition hook
- `AlertsPanel`: Alert management with modal details
- `ReportsTable` & `ReportsCharts`: Incident reporting
- `SettingsPanel`: Interactive configuration

### Detection Flow
1. Camera feed runs in `CameraFeed` component
2. Detection triggered (manual or random simulation)
3. `captureSnapshot()` draws video frame to canvas
4. `useFacialRecognition.detectFace()` processes image
5. `addDetection()` creates detection, alert, and incident records
6. Camera status updates to "alert"
7. UI reflects changes immediately

## Assumptions & Limitations

### Webcam Access
- Requires browser permission for camera access
- If denied, camera feeds will show empty
- Works best in Chrome, Firefox, Edge

### Facial Recognition
- **Simulated** - does not use real facial recognition API
- Generates random confidence scores and person details
- In production, integrate with services like:
  - Amazon Rekognition
  - Microsoft Face API
  - Google Cloud Vision

### Detection Triggering
- Manual "Test Detection" button for demo purposes
- Auto-detection simulated with random 30% chance every 10-30 seconds
- In production, integrate with ML models like:
  - YOLO for person detection
  - OpenPose for pose estimation
  - Custom trained models

### Data Persistence
- All data stored in React state (memory only)
- Refreshing the page clears all detections/alerts
- For production, integrate with:
  - Supabase/PostgreSQL for persistence
  - Cloud storage for snapshots (S3, Cloudflare R2)

### Performance
- Designed for up to 3 simultaneous camera feeds
- Higher counts may impact performance
- Video processing runs in main thread (Web Workers recommended for production)

## Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 14+
- Edge 80+

## Future Enhancements
- [ ] Real facial recognition API integration
- [ ] ML-based automatic person detection
- [ ] WebSocket for real-time multi-user sync
- [ ] Push notifications for mobile alerts
- [ ] Video recording and playback
- [ ] Multi-camera grid layouts (4x4, 6x6)
- [ ] Dark/Light theme toggle
- [ ] Export reports to PDF/CSV
