import type uPlot from 'uplot';
import type { ChartPlugin, PluginConfiguration } from '../../types/chart';

export interface CursorPluginConfig {
  sensitivity?: number;
  skipDuringDrag?: boolean;
  onCursorChange?: (index: number | null) => void;
}

export interface ZoomPluginConfig {
  wheelZoomRate?: number;
  dragZoom?: boolean;
  onZoom?: (scales: Record<string, any>) => void;
}

export interface TooltipPluginConfig {
  enabled?: boolean;
  position?: 'follow' | 'fixed';
  formatter?: (seriesIdx: number, dataIdx: number, value: number) => string;
}

/**
 * Creates a cursor tracking plugin with drag detection
 * This is our core plugin that preserves drag-to-zoom functionality
 */
export function createCursorPlugin(config: CursorPluginConfig = {}): ChartPlugin {
  const {
    sensitivity = 1.0,
    skipDuringDrag = true,
    onCursorChange
  } = config;

  return {
    hooks: {
      setCursor: (u: uPlot) => {
        // CRITICAL: Skip state updates during drag operations if enabled
        if (skipDuringDrag && u.select && (u.select.width > 0 || u.select.height > 0)) {
          console.log('Cursor plugin: Skipping state update during drag');
          return;
        }
        
        const idx = u.cursor.idx;
        if (onCursorChange) {
          onCursorChange(idx !== null && idx !== undefined ? idx : null);
        }
      }
    }
  };
}

/**
 * Creates a zoom plugin for wheel and drag zooming
 */
export function createZoomPlugin(config: ZoomPluginConfig = {}): ChartPlugin {
  const {
    wheelZoomRate = 0.75,
    dragZoom = true,
    onZoom
  } = config;

  return {
    hooks: {
      setScale: (u: uPlot, scaleKey: string) => {
        if (onZoom) {
          // Get all scales for the zoom callback
          const scales: Record<string, any> = {};
          Object.keys(u.scales).forEach(key => {
            scales[key] = { ...u.scales[key] };
          });
          onZoom(scales);
        }
      },
      ready: (u: uPlot) => {
        // Configure zoom behavior if needed
        if (!dragZoom) {
          // Could disable drag zoom here if needed
          console.log('Zoom plugin: Drag zoom configured');
        }
      }
    }
  };
}

/**
 * Creates a tooltip plugin
 */
export function createTooltipPlugin(config: TooltipPluginConfig = {}): ChartPlugin {
  const {
    enabled = true,
    position = 'follow',
    formatter
  } = config;

  if (!enabled) {
    return { hooks: {} };
  }

  return {
    hooks: {
      setCursor: (u: uPlot) => {
        const idx = u.cursor.idx;
        if (idx !== null && idx !== undefined) {
          // Simple tooltip implementation
          console.log(`Tooltip: Point ${idx}`);
          if (formatter) {
            // Custom formatting logic would go here
          }
        }
      }
    }
  };
}

/**
 * Creates a selection plugin
 */
export function createSelectionPlugin(config: { onSelect?: (selection: any) => void } = {}): ChartPlugin {
  const { onSelect } = config;

  return {
    hooks: {
      setSelect: (u: uPlot) => {
        if (onSelect && u.select) {
          onSelect({
            left: u.select.left,
            top: u.select.top,
            width: u.select.width,
            height: u.select.height
          });
        }
      }
    }
  };
}

/**
 * Plugin configuration factory
 */
export function configurePlugins(
  options: {
    onCursorChange?: (index: number | null) => void;
    enableDragZoom?: boolean;
    enableCursor?: boolean;
    pluginConfig?: PluginConfiguration;
    customPlugins?: ChartPlugin[];
    disableBuiltins?: boolean;
    pluginOrder?: 'prepend' | 'append' | 'replace';
  }
): ChartPlugin[] {
  const {
    onCursorChange,
    enableDragZoom = true,
    enableCursor = true,
    pluginConfig = {},
    customPlugins = [],
    disableBuiltins = false,
    pluginOrder = 'append'
  } = options;

  const builtinPlugins: ChartPlugin[] = [];

  // Add cursor plugin if enabled and onCursorChange provided
  if (!disableBuiltins && enableCursor && onCursorChange) {
    builtinPlugins.push(createCursorPlugin({
      ...pluginConfig.cursor,
      onCursorChange,
      skipDuringDrag: true // Always enable drag detection for our cursor plugin
    }));
  }

  // Add zoom plugin if enabled and explicitly configured
  if (!disableBuiltins && enableDragZoom && pluginConfig.zoom) {
    builtinPlugins.push(createZoomPlugin({
      ...pluginConfig.zoom
    }));
  }

  // Add tooltip plugin if configured
  if (!disableBuiltins && pluginConfig.tooltip?.enabled) {
    builtinPlugins.push(createTooltipPlugin(pluginConfig.tooltip));
  }

  // Combine plugins based on order preference
  switch (pluginOrder) {
    case 'prepend':
      return [...customPlugins, ...builtinPlugins];
    case 'replace':
      return customPlugins;
    case 'append':
    default:
      return [...builtinPlugins, ...customPlugins];
  }
}