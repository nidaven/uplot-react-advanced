# React uPlot Advanced

A high-performance React wrapper for uPlot with Grafana-style multi-chart synchronization and shadcn-style extensibility.

## Features

🚀 **Performance First**
- Minimal React overhead with smart memoization
- Preserves uPlot's native canvas performance
- RAF-throttled updates for smooth 60fps rendering
- Efficient data diffing to prevent unnecessary re-renders

🔄 **Multi-Chart Synchronization**
- Grafana-inspired dashboard architecture
- Cursor synchronization across multiple charts
- Zoom synchronization with external viewport control
- Configurable sync groups and behaviors

🎨 **shadcn-Style Extensibility** 
- Composable component architecture
- Full TypeScript support with comprehensive types
- CSS variables for theming integration
- forwardRef patterns for form integration

📊 **Complete Feature Set**
- All uPlot chart types: line, area, bar, scatter, candlestick
- Real-time streaming data support
- Advanced scales: time, log, arcsinh
- Interactive features: zoom, pan, select, cursor tracking
- Plugin system for custom extensions

## Quick Start

```bash
npm install @uplot/react-advanced uplot
```

```tsx
import { UPlotProvider, UPlotChart } from '@uplot/react-advanced';
import 'uplot/dist/uPlot.min.css';

function App() {
  const data = [
    [1, 2, 3, 4, 5], // x-axis
    [10, 20, 25, 30, 15] // y-axis
  ];

  const options = {
    title: 'My Chart',
    width: 800,
    height: 400,
    series: [
      { label: 'Time' },
      { label: 'Value', stroke: 'blue' }
    ]
  };

  return (
    <UPlotProvider>
      <UPlotChart data={data} options={options} />
    </UPlotProvider>
  );
}
```

## Multi-Chart Synchronization

Create dashboards with synchronized charts like Grafana:

```tsx
import { UPlotProvider, UPlotChart, TimeRangeController } from '@uplot/react-advanced';

function Dashboard() {
  const syncKey = 'dashboard';

  return (
    <UPlotProvider>
      {/* External time range controller */}
      <TimeRangeController syncKey={syncKey} />
      
      {/* Synchronized charts */}
      <UPlotChart 
        data={cpuData} 
        options={cpuOptions} 
        syncKey={syncKey}
        syncCursor={true}
        syncZoom={true}
      />
      
      <UPlotChart 
        data={memoryData} 
        options={memoryOptions} 
        syncKey={syncKey}
        syncCursor={true}
        syncZoom={true}
      />
    </UPlotProvider>
  );
}
```

## Performance Optimization

For high-frequency updates and large datasets:

```tsx
<UPlotChart
  data={streamingData}
  options={options}
  resetScales={false} // Don't recalculate scales on every update
  preserveCanvasOnUpdate={true} // Maintain canvas state when possible
  onReady={(chart) => console.log('Chart ready')}
/>
```

## External Viewport Control

Control multiple charts from a single time range controller:

```tsx
function TimeSeriesDashboard() {
  const timeController = useTimeRangeController('global');
  
  const handleZoomToLast24Hours = () => {
    const now = Date.now();
    timeController.setRange({
      min: now - 24 * 60 * 60 * 1000,
      max: now
    });
  };

  return (
    <UPlotProvider>
      <button onClick={handleZoomToLast24Hours}>
        Last 24 Hours
      </button>
      
      <UPlotChart syncKey="global" data={data1} options={options1} />
      <UPlotChart syncKey="global" data={data2} options={options2} />
      <UPlotChart syncKey="global" data={data3} options={options3} />
    </UPlotProvider>
  );
}
```

## API Reference

### Components

#### `UPlotChart`
Main chart component with performance optimizations.

```tsx
interface UPlotChartProps {
  data: uPlot.AlignedData;
  options: uPlot.Options;
  className?: string;
  style?: React.CSSProperties;
  
  // Performance options
  resetScales?: boolean;
  preserveCanvasOnUpdate?: boolean;
  
  // Sync options
  syncKey?: string;
  syncCursor?: boolean;
  syncZoom?: boolean;
  syncSelect?: boolean;
  
  // Event handlers
  onInit?: (chart: uPlot) => void;
  onDestroy?: (chart: uPlot) => void;
  onReady?: (chart: uPlot) => void;
  onSetSelect?: (chart: uPlot) => void;
  onSetCursor?: (chart: uPlot) => void;
  onSetScale?: (chart: uPlot, scaleKey: string) => void;
}
```

#### `UPlotProvider`
Root provider for sync and time range management.

#### `TimeRangeController`
External time range control component.

### Hooks

#### `useUPlot`
Core hook for uPlot lifecycle management with performance optimizations.

#### `useSyncManager`
Access to the sync management system.

#### `useTimeRange`
Access to time range state and controls.

## Architecture Principles

This library is built on three core principles:

1. **Performance First**: Minimal React overhead while preserving uPlot's performance
2. **Grafana-Inspired Sync**: Centralized coordination for multi-chart dashboards  
3. **shadcn-Style Extensibility**: Composable components you own and can customize

## Comparison with Existing Solutions

| Feature | @uplot/react-advanced | uplot-react | recharts | chart.js |
|---------|----------------------|-------------|-----------|----------|
| Performance | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Multi-chart sync | ✅ | ❌ | ❌ | ❌ |
| External viewport control | ✅ | ❌ | ❌ | ❌ |
| TypeScript support | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Bundle size | Small | Small | Medium | Large |
| Real-time streaming | ✅ | ✅ | ⭐⭐ | ⭐⭐ |

## Examples

See the `/examples` directory for complete implementations:

- `basic-example.tsx` - Simple time-series chart
- `multi-chart-sync.tsx` - Grafana-style synchronized dashboard
- `performance-demo.tsx` - High-performance streaming data
- `streaming-test.tsx` - Browser-based lifecycle and event monitoring

## Browser-Based Testing

This project includes a comprehensive test dashboard for running browser-based tests, including streaming and non-streaming scenarios. For detailed instructions on how to run these tests, please see the [Browser-Based Testing Guide](./tests/README.md).

## Contributing

This library follows the implementation plan in `IMPLEMENTATION_PLAN.md`. Key areas for contribution:

1. Additional chart types and visualizations
2. Plugin system extensions  
3. Performance optimizations
4. Documentation and examples

## License

MIT License - see LICENSE file for details.

## Acknowledgments

Built on top of the excellent [uPlot](https://github.com/leeoniya/uPlot) library by Leon Sorokin. Inspired by Grafana's dashboard architecture and shadcn's component design philosophy.