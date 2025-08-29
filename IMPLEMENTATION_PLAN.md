# React uPlot Component Implementation Plan

## Overview
Create a high-performance React uPlot component with Grafana-style multi-chart synchronization and shadcn-style extensibility, enabling all features from uPlot HTML examples while maintaining optimal performance.

## Research Summary

### Current Codebase Analysis
- **Existing Implementation**: Basic React wrapper at `uplot-wrappers/react/uplot-react.tsx`
- **Performance Issues**: Current wrapper recreates uPlot instance on most prop changes
- **Limited Features**: No sync capabilities, basic lifecycle management
- **Architecture**: Single monolithic component with useEffect-heavy implementation

### uPlot Capabilities Discovered
- **Sync System**: Built-in `uPlot.sync()` for cursor/zoom synchronization across charts
- **Zoom Features**: Multiple zoom modes (x, y, adaptive, omni) with touch support
- **Chart Types**: Line, area, bar, scatter, candlestick, heatmap, timeline
- **Advanced Features**: Real-time streaming, dynamic series management, custom scales
- **Performance**: Optimized canvas rendering, efficient data handling

### Grafana 2024 Architecture Insights
- **Dashboard Scenes**: New tree-based architecture for managing multiple visualizations
- **Multi-Time Range**: Support for different time ranges across panels
- **Data Frame Sync**: Centralized data synchronization across multiple charts
- **Performance**: Background variable loading, optimized rendering pipeline

### shadcn Component Patterns
- **Two-Layer Architecture**: Headless behavior + styled presentation
- **Composability**: Primitive components that can be combined
- **forwardRef**: Proper ref forwarding for form integration
- **Extensibility**: Full source code ownership and customization

## Implementation Plan

### Phase 1: Core Architecture & Performance Foundation

**1.1 High-Performance React Component Design**
- **Stable Ref Pattern**: Use `useRef` for uPlot instance with minimal re-creation
- **Memoized Config**: Deep memoization of uPlot options to prevent unnecessary recreations
- **Incremental Updates**: Smart diffing system to update only changed properties
- **Canvas Preservation**: Avoid destroying/recreating canvas when possible

**1.2 Multi-Layer Component Architecture** (shadcn-style)
```typescript
// Core Components
<UPlotProvider sync="dashboard-sync">
  <UPlotChart data={data} options={baseOptions}>
    <UPlotSeries type="line" {...seriesConfig} />
    <UPlotAxis scale="x" {...axisConfig} />
    <UPlotLegend position="bottom" />
    <UPlotZoom mode="x" />
  </UPlotChart>
</UPlotProvider>
```

**1.3 Headless Logic Layer**
- Separate business logic from presentation
- Composable hooks: `useUPlot()`, `useUPlotSync()`, `useUPlotZoom()`
- Plugin system for extensions

### Phase 2: Grafana-Style Multi-Chart Synchronization

**2.1 Sync Context System**
- Global sync manager using React Context
- Support multiple sync groups on same page
- Event-driven architecture for cursor/zoom sync
- Configurable sync rules (cursor, zoom, hover, selection)

**2.2 External Viewport Control**
```typescript
// External time range controller
<TimeRangeProvider>
  <TimeRangeControls />
  <UPlotChart syncKey="time-group" />
  <UPlotChart syncKey="time-group" />
</TimeRangeProvider>
```

**2.3 Advanced Sync Features**
- Scale synchronization across different chart types
- Series highlighting across charts
- Crossfilter-style selection propagation
- Time window broadcasting

### Phase 3: Feature Completeness (All uPlot HTML Examples)

**3.1 Chart Types & Visualizations**
- Line charts (basic, multi-series, stepped, spline)
- Area charts (filled, stacked, gradient)
- Bar charts (grouped, stacked, timeline)
- Scatter plots with quadtree optimization
- Candlestick/OHLC charts
- Heatmaps and specialized visualizations

**3.2 Interactive Features**
- Multi-axis zoom (X/Y/both)
- Touch gesture support
- Cursor snapping and binding
- Dynamic series add/remove
- Real-time streaming data

**3.3 Advanced Scales & Axes**
- Time scales with timezone support
- Logarithmic and arcsinh scales
- Custom scale transformations
- Multi-scale support (dual Y-axes)

### Phase 4: Performance Optimizations

**4.1 React-Specific Optimizations**
- Virtualization for large datasets
- Web Workers for data processing
- Efficient data diffing algorithms
- Memory leak prevention

**4.2 uPlot Performance Preservation**
- Minimal wrapper overhead
- Direct canvas manipulation when possible
- Efficient re-render strategies
- Bundle size optimization

**4.3 Browser-Based Lifecycle & Performance Monitoring**
- Create a new `StreamingTestExample` component to monitor real-time performance in a browser environment.
- Log component lifecycle events (mount, unmount), uPlot events (zoom, select), and performance metrics (render time, memory usage).
- Integrate this example into the main `ComprehensiveTestDashboard` for easy access and visualization.

### Phase 5: Developer Experience & Extensibility

**5.1 TypeScript-First Design**
- Full type safety for all uPlot options
- Generic type constraints for data structures
- Plugin type definitions

**5.2 shadcn-Style API Design**
- Composable component architecture
- CSS variables for theming
- Prop forwarding and ref handling
- Consistent naming conventions

**5.3 Plugin Ecosystem**
- Annotations and markers
- Statistical overlays (regression, bands)
- Export functionality (PNG, SVG, data)
- Custom path builders

## Architecture Principles

**Performance First:**
- Minimize React re-renders through smart memoization
- Preserve uPlot's native performance characteristics
- Use refs and callbacks to avoid prop drilling
- Implement incremental updates vs full recreation

**Grafana-Inspired Sync:**
- Centralized sync manager with pub/sub pattern
- External viewport controllers independent of individual charts
- Support for complex multi-dashboard scenarios
- Configurable sync behaviors per chart group

**shadcn-Style Extensibility:**
- Own your components - full source code access
- Composable API with primitive and compound components
- CSS variables and Tailwind integration
- forwardRef patterns for form integration

## Key Design Decisions

1. **Component Scope**: Composable system with separate components for different concerns
2. **Data Management**: Support both static and real-time streaming data
3. **Styling System**: CSS variables + Tailwind CSS integration
4. **Bundle Strategy**: Modular packages (core, plugins, themes)
5. **Backward Compatibility**: New implementation, migration path from existing wrapper

## Success Criteria

1. **Performance**: Maintain uPlot's native performance with minimal React overhead
2. **Feature Completeness**: Support all uPlot HTML example capabilities
3. **Synchronization**: Grafana-level multi-chart coordination
4. **Extensibility**: shadcn-level component customization and composability
5. **Developer Experience**: TypeScript-first, intuitive API, comprehensive documentation

This plan creates a best-in-class React uPlot component that maintains uPlot's performance while adding the multi-chart synchronization and extensibility patterns inspired by both Grafana's dashboard architecture and shadcn's component design philosophy.