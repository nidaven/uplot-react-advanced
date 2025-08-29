import { useState, useMemo, useRef } from 'react';
import { UPlotChart } from '../src/components/UPlotChart';
import { UPlotProvider } from '../src/components/UPlotProvider';
import type { AlignedData } from 'uplot';

function generateData(): AlignedData {
  const points = 200;
  const timestamps = [];
  const cpu = [];
  const memory = [];
  const network = [];
  const disk = [];
  
  const now = Date.now() / 1000;
  
  for (let i = 0; i < points; i++) {
    const timestamp = now - (points - i) * 60;
    timestamps.push(timestamp);
    
    // More realistic system metrics with some correlation
    cpu.push(Math.max(0, Math.sin(i / 20) * 30 + 50 + Math.random() * 20));
    memory.push(Math.max(0, Math.cos(i / 25) * 20 + 60 + Math.random() * 15));
    network.push(Math.max(0, Math.sin(i / 15) * 100 + 150 + Math.random() * 50));
    disk.push(Math.max(0, Math.cos(i / 30) * 40 + 80 + Math.random() * 30));
  }
  
  return [timestamps, cpu, memory, network, disk];
}

interface SeriesInfo {
  label: string;
  color: string;
  value: number | null;
  unit: string;
  visible: boolean;
}

export function CustomLegendDemo() {
  const chartRef = useRef<any>(null);
  const data = generateData();
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [seriesVisibility, setSeriesVisibility] = useState({
    1: true, // CPU
    2: true, // Memory
    3: true, // Network
    4: true, // Disk
  });

  const handleSetCursor = (chart: any) => {
    console.log('onSetCursor fired:', chart.cursor.idx);
    const idx = chart.cursor.idx;
    setHoveredPoint(idx !== null && idx !== undefined ? idx : null);
  };

  const seriesInfo: SeriesInfo[] = useMemo(() => {
    const pointIdx = hoveredPoint ?? data[0].length - 1;
    return [
      {
        label: 'CPU Usage',
        color: '#ef4444',
        value: data[1][pointIdx],
        unit: '%',
        visible: seriesVisibility[1],
      },
      {
        label: 'Memory Usage',
        color: '#10b981',
        value: data[2][pointIdx],
        unit: '%',
        visible: seriesVisibility[2],
      },
      {
        label: 'Network I/O',
        color: '#3b82f6',
        value: data[3][pointIdx],
        unit: ' MB/s',
        visible: seriesVisibility[3],
      },
      {
        label: 'Disk I/O',
        color: '#f59e0b',
        value: data[4][pointIdx],
        unit: ' MB/s',
        visible: seriesVisibility[4],
      },
    ];
  }, [data, hoveredPoint, seriesVisibility]);

  const chartOptions = useMemo(() => ({
    width: 900,
    height: 400,
    title: 'System Performance Metrics',
    scales: { 
      x: { time: true },
      y: { auto: true },
      y2: { side: 1, auto: true },
    },
    axes: [
      { 
        stroke: '#374151',
        grid: { stroke: '#e5e7eb', width: 1 },
        ticks: { stroke: '#9ca3af', width: 1 },
      },
      { 
        scale: 'y',
        stroke: '#374151',
        grid: { stroke: '#e5e7eb', width: 1 },
        values: (u: any, vals: number[]) => vals.map(v => v.toFixed(1) + '%'),
      },
      { 
        scale: 'y2',
        side: 1,
        stroke: '#374151',
        grid: { show: false },
        values: (u: any, vals: number[]) => vals.map(v => v.toFixed(0) + ' MB/s'),
      },
    ],
    series: [
      { label: 'Time' },
      { 
        label: 'CPU Usage',
        stroke: '#ef4444',
        width: 2,
        scale: 'y',
        show: seriesVisibility[1],
        points: { show: false },
      },
      { 
        label: 'Memory Usage',
        stroke: '#10b981',
        width: 2,
        scale: 'y',
        show: seriesVisibility[2],
        points: { show: false },
      },
      { 
        label: 'Network I/O',
        stroke: '#3b82f6',
        width: 2,
        scale: 'y2',
        show: seriesVisibility[3],
        points: { show: false },
      },
      { 
        label: 'Disk I/O',
        stroke: '#f59e0b',
        width: 2,
        scale: 'y2',
        show: seriesVisibility[4],
        points: { show: false },
      },
    ],
    cursor: {},
    legend: {
      show: false,
    },
  }), [seriesVisibility]);

  const toggleSeries = (seriesIdx: number) => {
    const newVisibility = { ...seriesVisibility, [seriesIdx]: !seriesVisibility[seriesIdx as keyof typeof seriesVisibility] };
    setSeriesVisibility(newVisibility);
  };


  return (
    <UPlotProvider>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Custom Legend Design Demo</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex gap-6">
            {/* Chart */}
            <div className="flex-1">
              <UPlotChart 
                ref={chartRef}
                data={data} 
                options={chartOptions}
                onSetCursor={handleSetCursor}
              />
            </div>

            {/* Custom Legend */}
            <div className="w-80 bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Live Metrics 
                <span className="text-sm text-gray-500 ml-2">
                  (Point: {hoveredPoint ?? 'latest'})
                </span>
              </h3>
              
              <div className="space-y-3">
                {seriesInfo.map((series, idx) => (
                  <div
                    key={series.label}
                    className={`flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer ${
                      series.visible 
                        ? 'bg-white shadow-sm border border-gray-200 hover:border-gray-300' 
                        : 'bg-gray-100 opacity-60 hover:opacity-80'
                    }`}
                    onClick={() => toggleSeries(idx + 1)}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: series.visible ? series.color : '#d1d5db' }}
                      />
                      <div>
                        <div className="font-medium text-sm text-gray-800">
                          {series.label}
                        </div>
                        <div className="text-xs text-gray-500">
                          {series.visible ? 'Visible' : 'Hidden'}
                        </div>
                      </div>
                    </div>
                    
                    {series.visible && (
                      <div className="text-right">
                        <div className="font-mono text-lg font-semibold" style={{ color: series.color }}>
                          {series.value?.toFixed(1)}{series.unit}
                        </div>
                        <div className="text-xs text-gray-500">
                          {hoveredPoint !== null ? 'Hovered' : 'Latest'}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-3 bg-blue-50 rounded-lg">
                <div className="text-xs text-blue-800 font-medium mb-1">Legend Features:</div>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Click to toggle series visibility</li>
                  <li>• Live values update on hover</li>
                  <li>• Custom styling & positioning</li>
                  <li>• Dual Y-axes support</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Statistics Cards */}
          {seriesInfo.filter(s => s.visible).map((series) => (
            <div key={series.label} className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: series.color }}
                />
                <span className="text-sm font-medium text-gray-700">{series.label}</span>
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold" style={{ color: series.color }}>
                  {series.value?.toFixed(1)}
                </span>
                <span className="text-gray-500 ml-1">{series.unit}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Current value
              </div>
            </div>
          ))}
        </div>
      </div>
    </UPlotProvider>
  );
}