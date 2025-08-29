// Main exports
export { UPlotChart } from './components/UPlotChart';
export { UPlotProvider } from './components/UPlotProvider';
export { TimeRangeController } from './components/TimeRangeController';

// Context providers and hooks
export { UPlotSyncProvider, useSyncManager, useCreateSyncKey } from './context/sync-context';
export { TimeRangeProvider, useTimeRange, useTimeRangeController } from './context/time-range-context';

// Hooks
export { useUPlot } from './hooks/use-uplot';

// Types
export type {
  UPlotChartProps,
  SyncConfig,
  SyncManager,
  TimeRange,
  TimeRangeControllerProps,
  UPlotSeriesProps,
  UPlotAxisProps,
  UPlotScaleProps,
  PerformanceMetrics,
  UPlotPlugin,
  DeepPartial,
} from './types';

// Utilities
export {
  deepEqual,
  fastHash,
  memoizeOptions,
  getOptionsUpdateType,
  dataEqual,
  generateSyncKey,
  debounce,
  rafThrottle,
  parseColor,
  formatNumber,
  formatTime,
} from './utils';

export { cn } from './utils/cn';