import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, ZAxis } from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, Grid3X3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDetection } from '@/context/DetectionContext';

const COLORS = ['hsl(173, 80%, 40%)', 'hsl(280, 70%, 55%)', 'hsl(38, 92%, 50%)', 'hsl(0, 85%, 55%)', 'hsl(142, 70%, 45%)'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface HeatmapCell {
  location: string;
  month: string;
  monthIndex: number;
  locationIndex: number;
  count: number;
}

export function ReportsCharts() {
  const { incidents, cameras } = useDetection();
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  // Get unique locations from cameras
  const locations = cameras.map(c => c.location.split(' - ')[0]);

  // Prepare data for charts
  const incidentsByCamera = cameras.map(camera => ({
    name: camera.name.replace('Camera ', 'Cam '),
    incidents: incidents.filter(i => i.cameraId === camera.id).length,
    location: camera.location,
  }));

  const incidentsByHour = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${hour.toString().padStart(2, '0')}:00`,
    incidents: incidents.filter(i => new Date(i.timestamp).getHours() === hour).length,
  }));

  const severityData = [
    { name: 'Critical', value: incidents.filter(i => !i.resolved).length, color: 'hsl(0, 85%, 55%)' },
    { name: 'Resolved', value: incidents.filter(i => i.resolved).length, color: 'hsl(142, 70%, 45%)' },
  ];

  // Create heatmap data with months (X) and locations (Y)
  const heatmapData: HeatmapCell[] = [];
  locations.forEach((location, locationIndex) => {
    MONTHS.forEach((month, monthIndex) => {
      // Generate realistic data based on existing incidents + some simulated historical data
      const camera = cameras[locationIndex];
      const actualCount = incidents.filter(i => {
        const incidentMonth = new Date(i.timestamp).getMonth();
        return i.cameraId === camera?.id && incidentMonth === monthIndex;
      }).length;
      
      // Add some simulated baseline data for demo
      const baselineCount = Math.floor(Math.random() * 8) + (locationIndex % 3) + (monthIndex % 4);
      
      heatmapData.push({
        location,
        month,
        monthIndex,
        locationIndex,
        count: actualCount + baselineCount,
      });
    });
  });

  const maxHeatmapValue = Math.max(...heatmapData.map(d => d.count), 1);

  const getHeatmapColor = (count: number) => {
    const intensity = count / maxHeatmapValue;
    if (intensity === 0) return 'hsl(222, 47%, 15%)';
    if (intensity < 0.25) return 'hsl(173, 80%, 30%)';
    if (intensity < 0.5) return 'hsl(173, 80%, 40%)';
    if (intensity < 0.75) return 'hsl(38, 92%, 50%)';
    return 'hsl(0, 85%, 55%)';
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Analytics & Visualization
        </h2>
      </div>

      <Tabs defaultValue="bar" className="p-4">
        <TabsList className="mb-4">
          <TabsTrigger value="bar" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            By Camera
          </TabsTrigger>
          <TabsTrigger value="line" className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Timeline
          </TabsTrigger>
          <TabsTrigger value="pie" className="gap-2">
            <PieIcon className="w-4 h-4" />
            Status
          </TabsTrigger>
          <TabsTrigger value="heatmap" className="gap-2">
            <Grid3X3 className="w-4 h-4" />
            Heatmap
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bar">
          <div className="h-64">
            {incidents.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No incident data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incidentsByCamera}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 18%)" />
                  <XAxis 
                    dataKey="name" 
                    stroke="hsl(215, 20%, 65%)" 
                    fontSize={12}
                    fontFamily="JetBrains Mono"
                  />
                  <YAxis 
                    stroke="hsl(215, 20%, 65%)" 
                    fontSize={12}
                    fontFamily="JetBrains Mono"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(222, 47%, 10%)',
                      border: '1px solid hsl(222, 47%, 18%)',
                      borderRadius: '8px',
                      fontFamily: 'JetBrains Mono',
                    }}
                    labelStyle={{ color: 'hsl(210, 40%, 98%)' }}
                  />
                  <Bar 
                    dataKey="incidents" 
                    fill="hsl(173, 80%, 40%)" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </TabsContent>

        <TabsContent value="line">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={incidentsByHour}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 18%)" />
                <XAxis 
                  dataKey="hour" 
                  stroke="hsl(215, 20%, 65%)" 
                  fontSize={10}
                  fontFamily="JetBrains Mono"
                  interval={2}
                />
                <YAxis 
                  stroke="hsl(215, 20%, 65%)" 
                  fontSize={12}
                  fontFamily="JetBrains Mono"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(222, 47%, 10%)',
                    border: '1px solid hsl(222, 47%, 18%)',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="incidents" 
                  stroke="hsl(173, 80%, 40%)" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(173, 80%, 40%)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="pie">
          <div className="h-64">
            {incidents.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No incident data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(222, 47%, 10%)',
                      border: '1px solid hsl(222, 47%, 18%)',
                      borderRadius: '8px',
                      fontFamily: 'JetBrains Mono',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </TabsContent>

        <TabsContent value="heatmap">
          <div className="p-4">
            {/* Heatmap Grid: X = Months, Y = Locations */}
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                {/* Month Headers */}
                <div className="flex mb-2">
                  <div className="w-24 flex-shrink-0" />
                  {MONTHS.map(month => (
                    <div key={month} className="flex-1 text-center text-xs font-display text-muted-foreground">
                      {month}
                    </div>
                  ))}
                </div>
                
                {/* Location Rows */}
                {locations.map((location, locationIndex) => (
                  <div key={location} className="flex mb-1">
                    <div className="w-24 flex-shrink-0 text-xs font-display text-muted-foreground flex items-center pr-2 truncate">
                      {location}
                    </div>
                    {MONTHS.map((month, monthIndex) => {
                      const cell = heatmapData.find(
                        d => d.locationIndex === locationIndex && d.monthIndex === monthIndex
                      );
                      return (
                        <div
                          key={`${location}-${month}`}
                          className="flex-1 aspect-[2/1] mx-0.5 rounded heatmap-cell flex items-center justify-center cursor-pointer"
                          style={{ backgroundColor: getHeatmapColor(cell?.count || 0) }}
                          onClick={() => cell && setSelectedCell(cell)}
                        >
                          <span className="text-xs font-display font-bold text-foreground">
                            {cell?.count || 0}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(222, 47%, 15%)' }} />
                <span className="text-xs text-muted-foreground">None</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(173, 80%, 40%)' }} />
                <span className="text-xs text-muted-foreground">Low</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(38, 92%, 50%)' }} />
                <span className="text-xs text-muted-foreground">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(0, 85%, 55%)' }} />
                <span className="text-xs text-muted-foreground">High</span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Heatmap Detail Dialog */}
      <Dialog open={!!selectedCell} onOpenChange={() => setSelectedCell(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Incident Details</DialogTitle>
          </DialogHeader>
          {selectedCell && (
            <div className="space-y-4">
              <div>
                <span className="text-sm text-muted-foreground">Location</span>
                <p className="text-lg font-medium text-foreground">{selectedCell.location}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Month</span>
                <p className="text-lg font-medium text-foreground">{selectedCell.month}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Total Incidents</span>
                <p className="text-3xl font-display font-bold text-primary">{selectedCell.count}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
