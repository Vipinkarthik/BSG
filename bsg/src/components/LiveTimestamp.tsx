import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { format } from 'date-fns';

export function LiveTimestamp() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-secondary/50 border border-border">
      <Clock className="w-5 h-5 text-primary" />
      <div className="flex flex-col">
        <span className="text-sm font-display text-foreground">
          {format(currentTime, 'EEEE, MMMM do, yyyy')}
        </span>
        <span className="text-lg font-display font-bold text-primary">
          {format(currentTime, 'HH:mm:ss')}
        </span>
      </div>
      <div className="ml-2 flex items-center gap-2">
        <span className="status-dot status-dot-active" />
        <span className="text-xs text-muted-foreground font-display uppercase tracking-wider">Live</span>
      </div>
    </div>
  );
}
