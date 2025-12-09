import React from 'react';
import { NavLink } from '@/components/NavLink';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  FileText, 
  Settings, 
  Shield,
  Radio,
  Video
} from 'lucide-react';
import { useDetection } from '@/context/DetectionContext';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/live-feeds', icon: Video, label: 'Live Feeds' },
  { path: '/alerts', icon: AlertTriangle, label: 'Alerts' },
  { path: '/reports', icon: FileText, label: 'Reports' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const { alerts } = useDetection();
  const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged).length;

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border z-50">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-sidebar-border">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-foreground">COMMAND</span>
          <span className="text-xs text-primary font-display tracking-wider">CENTER</span>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="mx-4 my-4 p-3 rounded-lg bg-sidebar-accent border border-sidebar-border">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-success animate-pulse" />
          <span className="text-xs font-display text-sidebar-foreground">System Online</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] text-muted-foreground">All feeds operational</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-4 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium",
              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              "transition-all duration-200"
            )}
            activeClassName="bg-sidebar-accent text-sidebar-primary"
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
            {item.path === '/alerts' && unacknowledgedAlerts > 0 && (
              <Badge 
                variant="destructive" 
                className="ml-auto text-[10px] px-1.5 py-0 h-5 min-w-5 flex items-center justify-center animate-pulse"
              >
                {unacknowledgedAlerts}
              </Badge>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
        <div className="text-[10px] text-muted-foreground font-display">
          <div>v2.0.0 - Live Detection</div>
          <div className="flex items-center gap-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            <span>Facial Recognition Active</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
