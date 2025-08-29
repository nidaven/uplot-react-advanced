import { createContext, useContext, useCallback, useRef, type ReactNode } from 'react';
import uPlot from 'uplot';
import type { SyncConfig, SyncManager } from '@/types';
import { generateSyncKey } from '@/utils';

interface SyncContextValue {
  manager: SyncManager;
  createSyncKey: () => string;
}

const SyncContext = createContext<SyncContextValue | null>(null);

interface RegisteredChart {
  chart: uPlot;
  config: SyncConfig;
  unsubscribe?: () => void;
}

interface SyncGroup {
  key: string;
  charts: RegisteredChart[];
  uplotSync: any; // uPlot sync instance
  syncInProgress: boolean; // Track sync state to prevent loops
}

interface UPlotSyncProviderProps {
  children: ReactNode;
}

export function UPlotSyncProvider({ children }: UPlotSyncProviderProps) {
  const syncGroups = useRef<Map<string, SyncGroup>>(new Map());
  
  const manager: SyncManager = {
    register: useCallback((chart: uPlot, config: SyncConfig) => {
      let group = syncGroups.current.get(config.key);
      
      if (!group) {
        // Create new sync group with uPlot's sync system
        const uplotSync = (uPlot as any).sync(config.key);
        group = {
          key: config.key,
          charts: [],
          uplotSync,
          syncInProgress: false,
        };
        syncGroups.current.set(config.key, group);
      }
      
      // Subscribe chart to uPlot's built-in sync system
      // uPlot handles all sync automatically when cursor.sync is configured in options
      group.uplotSync.sub(chart);
      
      const registeredChart: RegisteredChart = {
        chart,
        config,
        unsubscribe: () => {
          group.uplotSync.unsub(chart);
        }
      };
      
      group.charts.push(registeredChart);
    }, []),
    
    unregister: useCallback((chart: uPlot) => {
      for (const [key, group] of syncGroups.current.entries()) {
        const chartIndex = group.charts.findIndex(c => c.chart === chart);
        if (chartIndex !== -1) {
          group.charts[chartIndex];
          
          // Unsubscribe from uPlot sync
          group.uplotSync?.unsub(chart);
          
          // Remove from group
          group.charts.splice(chartIndex, 1);
          
          // Clean up empty groups
          if (group.charts.length === 0) {
            syncGroups.current.delete(key);
          }
          break;
        }
      }
    }, []),
    
    broadcast: useCallback((type: string, source: uPlot, ...args: any[]) => {
      for (const group of syncGroups.current.values()) {
        const sourceChart = group.charts.find(c => c.chart === source);
        if (!sourceChart) continue;
        
        // Broadcast to other charts in the same group
        group.charts.forEach(({ chart, config }) => {
          if (chart === source) return;
          
          switch (type) {
            case 'setCursor':
              if (config.cursor && args[0] && args[1]) {
                chart.setCursor({ left: args[0], top: args[1] }, false);
              }
              break;
              
            case 'setScale':
              if (config.zoom && args[0] && args[1]) {
                const scaleKey = args[0];
                const { min, max } = args[1];
                chart.setScale(scaleKey, { min, max });
              }
              break;
              
            case 'setSelect':
              if (config.select && args[0]) {
                chart.setSelect(args[0], false);
              }
              break;
              
            case 'setSeries':
              if (config.focus && args[0] !== undefined && args[1]) {
                chart.setSeries(args[0], args[1], false);
              }
              break;
              
            case 'setLegend':
              if (config.legend && args[0]) {
                chart.setLegend(args[0], false);
              }
              break;
          }
        });
      }
    }, []),
    
    getSync: useCallback((key: string) => {
      const group = syncGroups.current.get(key);
      return group?.uplotSync;
    }, []),
    
    getSyncConfig: useCallback((syncKey: string, config: SyncConfig) => {
      // Generate uPlot-compatible sync configuration with memoized functions
      return {
        key: syncKey,
        setSeries: config.focus !== false, // Default to true unless explicitly disabled
        setScale: config.zoom !== false,   // Enable scale sync for zoom operations
        filters: syncFilters,
        match: matchFunctions,
      };
    }, []),
  };
  
  const createSyncKey = useCallback(() => generateSyncKey(), []);
  
  return (
    <SyncContext.Provider value={{ manager, createSyncKey }}>
      {children}
    </SyncContext.Provider>
  );
}

// Memoized sync filter functions to prevent recreation on every render
const syncFilters = {
  pub: (type: string) => {
    // Filter which events to publish
    if (type === 'mouseup' || type === 'mousedown') {
      return true; // Always allow mouse up/down by default
    }
    return true;
  },
  sub: (_type: string) => {
    // Filter which events to subscribe to
    return true;
  }
};

// Memoized scale/series matching functions to prevent recreation
const matchScaleKeys = (ownScaleKey: string, extScaleKey: string) => ownScaleKey === extScaleKey;

const matchSeriesIdxs = (ownChart: uPlot, extChart: uPlot, extSeriesIdx: number | null) => {
  if (extSeriesIdx == null) return null;
  
  const extSeriesLabel = extChart.series[extSeriesIdx]?.label;
  if (!extSeriesLabel) return extSeriesIdx;
  
  // Find matching series by label
  const matchingIdx = ownChart.series.findIndex(s => s.label === extSeriesLabel);
  return matchingIdx >= 0 ? matchingIdx : extSeriesIdx;
};

const matchFunctions = [matchScaleKeys, matchScaleKeys, matchSeriesIdxs];

export function useSyncManager(): SyncManager {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncManager must be used within a UPlotSyncProvider');
  }
  return context.manager;
}

export function useCreateSyncKey(): () => string {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useCreateSyncKey must be used within a UPlotSyncProvider');
  }
  return context.createSyncKey;
}