import React, { useState } from 'react';
import { Settings, ChevronRight, MapPin, Camera, Bell, Shield, Database, Wifi } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useDetection } from '@/context/DetectionContext';
import { cn } from '@/lib/utils';

interface SettingsCategory {
  id: string;
  icon: React.ElementType;
  title: string;
  items: SettingsItemConfig[];
}

interface SettingsItemConfig {
  id: string;
  label: string;
  value: string | number | boolean;
  type: 'text' | 'number' | 'toggle' | 'location';
  description?: string;
}

const initialSettings: SettingsCategory[] = [
  {
    id: 'locations',
    icon: MapPin,
    title: 'Camera Locations',
    items: [
      { id: 'loc-1', label: 'Main Entrance', value: 'Building A - Ground Floor', type: 'location', description: 'Primary entry point monitoring' },
      { id: 'loc-2', label: 'Parking Lot', value: 'Section B - Outdoor', type: 'location', description: 'Vehicle and pedestrian area' },
      { id: 'loc-3', label: 'Server Room', value: 'Floor 2 - Restricted', type: 'location', description: 'High security zone' },
      { id: 'loc-4', label: 'Warehouse', value: 'Loading Bay - Industrial', type: 'location', description: 'Shipping and receiving area' },
      { id: 'loc-5', label: 'Reception', value: 'Main Lobby - Public', type: 'location', description: 'Visitor management area' },
      { id: 'loc-6', label: 'Emergency Exit', value: 'Stairwell C - Fire Route', type: 'location', description: 'Emergency egress point' },
    ],
  },
  {
    id: 'cameras',
    icon: Camera,
    title: 'Camera Settings',
    items: [
      { id: 'cam-res', label: 'Default Resolution', value: '1080p', type: 'text', description: 'Video quality setting' },
      { id: 'cam-fps', label: 'Frame Rate', value: 30, type: 'number', description: 'Frames per second' },
      { id: 'cam-nightvision', label: 'Night Vision', value: true, type: 'toggle', description: 'Auto IR mode' },
      { id: 'cam-motion', label: 'Motion Detection', value: true, type: 'toggle', description: 'Movement sensitivity' },
    ],
  },
  {
    id: 'alerts',
    icon: Bell,
    title: 'Alert Preferences',
    items: [
      { id: 'alert-sound', label: 'Sound Alerts', value: true, type: 'toggle', description: 'Audio notifications' },
      { id: 'alert-email', label: 'Email Notifications', value: false, type: 'toggle', description: 'Send to admin email' },
      { id: 'alert-threshold', label: 'Detection Threshold', value: 75, type: 'number', description: 'Minimum confidence %' },
    ],
  },
  {
    id: 'security',
    icon: Shield,
    title: 'Security Settings',
    items: [
      { id: 'sec-2fa', label: 'Two-Factor Auth', value: true, type: 'toggle', description: 'Enhanced login security' },
      { id: 'sec-session', label: 'Session Timeout', value: 30, type: 'number', description: 'Auto logout (minutes)' },
      { id: 'sec-logging', label: 'Audit Logging', value: true, type: 'toggle', description: 'Track all actions' },
    ],
  },
  {
    id: 'storage',
    icon: Database,
    title: 'Storage & Retention',
    items: [
      { id: 'store-retention', label: 'Retention Period', value: 30, type: 'number', description: 'Days to keep recordings' },
      { id: 'store-compress', label: 'Auto Compression', value: true, type: 'toggle', description: 'Reduce file sizes' },
      { id: 'store-backup', label: 'Cloud Backup', value: false, type: 'toggle', description: 'Offsite storage' },
    ],
  },
  {
    id: 'network',
    icon: Wifi,
    title: 'Network Configuration',
    items: [
      { id: 'net-port', label: 'Stream Port', value: 8554, type: 'number', description: 'RTSP streaming port' },
      { id: 'net-ssl', label: 'SSL Encryption', value: true, type: 'toggle', description: 'Secure connections' },
      { id: 'net-bandwidth', label: 'Max Bandwidth', value: '10 Mbps', type: 'text', description: 'Per camera limit' },
    ],
  },
];

export function SettingsPanel() {
  const [settings, setSettings] = useState(initialSettings);
  const [selectedItem, setSelectedItem] = useState<{ category: string; item: SettingsItemConfig } | null>(null);
  const [editValue, setEditValue] = useState<string | number | boolean>('');

  const handleItemClick = (categoryId: string, item: SettingsItemConfig) => {
    setSelectedItem({ category: categoryId, item });
    setEditValue(item.value);
  };

  const handleSave = () => {
    if (!selectedItem) return;

    setSettings(prev => prev.map(category => {
      if (category.id !== selectedItem.category) return category;
      return {
        ...category,
        items: category.items.map(item => {
          if (item.id !== selectedItem.item.id) return item;
          return { ...item, value: editValue };
        }),
      };
    }));

    setSelectedItem(null);
  };

  const handleToggle = (categoryId: string, itemId: string) => {
    setSettings(prev => prev.map(category => {
      if (category.id !== categoryId) return category;
      return {
        ...category,
        items: category.items.map(item => {
          if (item.id !== itemId || item.type !== 'toggle') return item;
          return { ...item, value: !item.value };
        }),
      };
    }));
  };

  return (
    <div className="space-y-6">
      {settings.map(category => (
        <div key={category.id} className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/30">
            <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
              <category.icon className="w-5 h-5 text-primary" />
              {category.title}
            </h2>
          </div>

          <div className="divide-y divide-border">
            {category.items.map(item => (
              <div
                key={item.id}
                className={cn(
                  "px-4 py-3 flex items-center justify-between gap-4 transition-colors",
                  item.type !== 'toggle' && "cursor-pointer hover:bg-muted/30"
                )}
                onClick={() => item.type !== 'toggle' && handleItemClick(category.id, item)}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  {item.description && (
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  )}
                </div>

                {item.type === 'toggle' ? (
                  <Switch
                    checked={item.value as boolean}
                    onCheckedChange={() => handleToggle(category.id, item.id)}
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-primary font-display">
                      {String(item.value)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Edit Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Edit {selectedItem?.item.label}
            </DialogTitle>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-4">
              {selectedItem.item.description && (
                <p className="text-sm text-muted-foreground">
                  {selectedItem.item.description}
                </p>
              )}

              {selectedItem.item.type === 'number' ? (
                <Input
                  type="number"
                  value={editValue as number}
                  onChange={(e) => setEditValue(Number(e.target.value))}
                  className="font-display"
                />
              ) : (
                <Input
                  type="text"
                  value={editValue as string}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="font-display"
                />
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedItem(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
