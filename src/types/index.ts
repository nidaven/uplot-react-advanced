import type uPlot from 'uplot';

// Re-export uPlot types for convenience
export type { AlignedData, Options, Series, Scale, Axis } from 'uplot';

// Enhanced types for our React wrapper
export interface UPlotChartProps {
  data: uPlot.AlignedData;
  options: uPlot.Options;
  className?: string;
  style?: React.CSSProperties;
  onInit?: (chart: uPlot) => void;
  onDestroy?: (chart: uPlot) => void;
  onReady?: (chart: uPlot) => void;
  onSetSelect?: (chart: uPlot) => void;
  onSetCursor?: (chart: uPlot) => void;
  onSetScale?: (chart: uPlot, scaleKey: string) => void;
  // Performance optimization flags
  resetScales?: boolean;
  preserveCanvasOnUpdate?: boolean;
  // Sync configuration
  syncKey?: string;
  syncCursor?: boolean;
  syncZoom?: boolean;
  syncSelect?: boolean;
}

// Sync system types
export interface SyncConfig {
  key: string;
  cursor?: boolean;
  zoom?: boolean;
  select?: boolean;
  focus?: boolean;
  legend?: boolean;
  mouseUpDown?: boolean; // Allow filtering mouse up/down events
}

export interface SyncManager {
  register: (chart: uPlot, config: SyncConfig) => void;
  unregister: (chart: uPlot) => void;
  broadcast: (type: string, source: uPlot, ...args: any[]) => void;
  getSync: (key: string) => any;
  getSyncConfig: (syncKey: string, config: SyncConfig) => any;
}

// Time range control types
export interface TimeRange {
  min: number;
  max: number;
}

export interface TimeRangeControllerProps {
  initialRange?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
  syncKey?: string;
}

// Component composition types
export interface UPlotSeriesProps {
  label?: string;
  stroke?: string | uPlot.Series.Stroke;
  fill?: string | uPlot.Series.Fill;
  width?: number;
  dash?: number[];
  points?: uPlot.Series.Points;
  show?: boolean;
  scale?: string;
  value?: uPlot.Series.Value;
  alpha?: number;
  // Path builders
  paths?: (u: uPlot, seriesIdx: number, idx0: number, idx1: number) => uPlot.Series.Paths | null;
}

export interface UPlotAxisProps {
  scale?: string;
  side?: 0 | 1 | 2 | 3;
  size?: uPlot.Axis.Size;
  space?: uPlot.Axis.Space;
  gap?: number;
  font?: string | any; // uPlot.Axis.Font not available in some versions
  labelFont?: string | any; // uPlot.Axis.Font not available in some versions
  labelSize?: number;
  labelGap?: number;
  stroke?: string;
  grid?: uPlot.Axis.Grid;
  ticks?: uPlot.Axis.Ticks;
  splits?: uPlot.Axis.Splits;
  values?: uPlot.Axis.Values;
  filter?: uPlot.Axis.Filter;
  incrs?: uPlot.Axis.Incrs;
}

export interface UPlotScaleProps {
  key: string;
  time?: boolean;
  auto?: boolean;
  range?: uPlot.Scale.Range;
  min?: number;
  max?: number;
  log?: number;
  asinh?: number;
  dir?: 1 | -1;
  ori?: 0 | 1;
  distr?: 1 | 2 | 3;
}

// Performance monitoring types
export interface PerformanceMetrics {
  renderTime: number;
  updateTime: number;
  dataPoints: number;
  seriesCount: number;
  recreations: number;
}

// Plugin system types
export interface UPlotPlugin {
  hooks?: Partial<uPlot.Hooks.Defs>;
  init?: (u: uPlot, opts: uPlot.Options, data: uPlot.AlignedData) => void;
  destroy?: (u: uPlot) => void;
}

// Utility types for deep partial and memoization
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type MemoizedOptions = {
  options: uPlot.Options;
  hash: string;
  timestamp: number;
};

// Re-export chart-specific types
export * from './chart';