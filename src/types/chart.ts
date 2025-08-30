import type uPlot from 'uplot';
import type { AlignedData } from 'uplot';

export interface ChartProps {
  data: AlignedData;
  options: uPlot.Options;
  className?: string;
  style?: React.CSSProperties;
  onCursorChange?: (index: number | null) => void;
  
  // Plugin Configuration Props - Phase 2.2
  plugins?: ChartPlugin[];
  enableDragZoom?: boolean;
  enableCursor?: boolean;
  pluginConfig?: PluginConfiguration;
  disableBuiltinPlugins?: boolean;
  pluginOrder?: 'prepend' | 'append' | 'replace';
}

export interface ChartData extends AlignedData {}

export interface ChartOptions extends uPlot.Options {}

export interface LegendProps {
  data: AlignedData;
  cursorIndex: number | null;
  className?: string;
  style?: React.CSSProperties;
}

export interface LegendValues {
  cpu: string;
  memory: string;
  timestamp: string;
}

export interface CursorState {
  index: number | null;
  values: LegendValues;
}

export interface ChartPlugin {
  hooks: {
    setCursor?: (u: uPlot) => void;
    setSelect?: (u: uPlot) => void;
    setScale?: (u: uPlot, key: string) => void;
    ready?: (u: uPlot) => void;
    destroy?: (u: uPlot) => void;
  };
}

export interface PluginConfiguration {
  cursor?: {
    sensitivity?: number;
    skipDuringDrag?: boolean;
  };
  zoom?: {
    wheelZoomRate?: number;
    dragZoom?: boolean;
  };
  tooltip?: {
    enabled?: boolean;
    position?: 'follow' | 'fixed';
  };
}

export interface ChartConfiguration {
  width?: number;
  height?: number;
  plugins?: ChartPlugin[];
  showLegend?: boolean;
  enableZoom?: boolean;
  enableCursor?: boolean;
}