import { useRef, useEffect, useCallback, useMemo, useState } from 'react';
import uPlot from 'uplot';
import type { UPlotChartProps, MemoizedOptions, PerformanceMetrics } from '@/types';
import { useSyncManager } from '@/context/sync-context';
import { 
  memoizeOptions, 
  getOptionsUpdateType, 
  dataEqual, 
  debounce,
  rafThrottle 
} from '@/utils';

interface UseUPlotOptions extends UPlotChartProps {
  target?: HTMLElement | null;
  debug?: boolean;
}

interface UseUPlotReturn {
  chartRef: React.RefObject<uPlot | null>;
  containerRef: React.RefObject<HTMLDivElement>;
  isReady: boolean;
  metrics: PerformanceMetrics;
  recreateChart: () => void;
  updateData: (data: uPlot.AlignedData, resetScales?: boolean) => void;
  updateOptions: (options: uPlot.Options) => void;
}

export function useUPlot({
  data,
  options,
  onInit,
  onDestroy,
  onReady,
  onSetSelect,
  onSetCursor,
  onSetScale,
  resetScales = true,
  // preserveCanvasOnUpdate = true, // Currently unused but kept for future use
  syncKey,
  syncCursor = true,
  syncZoom = true,
  syncSelect = true,
  target,
  debug = false,
}: UseUPlotOptions): UseUPlotReturn {
  
  const chartRef = useRef<uPlot | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const syncManager = useSyncManager();
  
  // Performance tracking
  const metricsRef = useRef<PerformanceMetrics>({
    renderTime: 0,
    updateTime: 0,
    dataPoints: 0,
    seriesCount: 0,
    recreations: 0,
  });
  
  // Memoization
  const memoizedOptionsRef = useRef<MemoizedOptions>();
  const previousDataRef = useRef<uPlot.AlignedData>();
  const [isReady, setIsReady] = useState(false);
  
  // Create sync instance like working demo
  const uplotSync = useMemo(() => {
    return syncKey ? (uPlot as any).sync(syncKey) : null;
  }, [syncKey]);

  // Create stable options without sync configuration embedded
  const stableOptions = useMemo(() => {
    let processedOptions = { ...options };
    
    // Add cursor config for sync but let manual sync handle the actual sync
    if (syncKey && (syncCursor || syncZoom || syncSelect)) {
      processedOptions.cursor = {
        lock: true,
        focus: { prox: 16 },
        sync: {
          key: syncKey,
          setSeries: true,
          filters: {
            pub: () => true,
          },
          match: [(own: any, ext: any) => own == ext, (own: any, ext: any) => own == ext],
        },
        ...options.cursor,
      };
    }
    
    return processedOptions;
  }, [options, syncKey, syncCursor, syncZoom, syncSelect]);

  // Use standard memoization like the official wrapper
  const memoizedOptions = useMemo(() => {
    const memo = memoizeOptions(stableOptions, memoizedOptionsRef.current);
    memoizedOptionsRef.current = memo;
    return memo;
  }, [stableOptions]);
  
  // Debounced resize handler for performance
  const debouncedResize = useMemo(
    () => debounce(() => {
      if (chartRef.current) {
        chartRef.current.syncRect();
      }
    }, 100),
    []
  );
  
  // RAF-throttled data updates for smooth animations
  const throttledDataUpdate = useMemo(
    () => rafThrottle((newData: uPlot.AlignedData, resetScales: boolean) => {
      if (!chartRef.current) return;
      
      const startTime = performance.now();
      
      try {
        chartRef.current.setData(newData, resetScales);
        
        metricsRef.current.updateTime = performance.now() - startTime;
        metricsRef.current.dataPoints = newData.reduce((sum, series) => sum + (series?.length || 0), 0);
        
        if (debug) {
          console.log('Data update performance:', metricsRef.current.updateTime.toFixed(2) + 'ms');
        }
      } catch (error) {
        console.error('Error updating uPlot data:', error);
      }
    }),
    [debug]
  );
  
  // Chart creation function
  const createChart = useCallback(() => {
    const targetElement = target || containerRef.current;
    if (!targetElement) return null;
    
    const startTime = performance.now();
    
    try {
      const chart = new uPlot(memoizedOptions.options, data, targetElement);
      
      metricsRef.current.renderTime = performance.now() - startTime;
      metricsRef.current.recreations++;
      metricsRef.current.seriesCount = memoizedOptions.options.series?.length || 0;
      metricsRef.current.dataPoints = data.reduce((sum, series) => sum + (series?.length || 0), 0);
      
      if (debug) {
        console.log('Chart creation performance:', metricsRef.current.renderTime.toFixed(2) + 'ms');
      }
      
      // Manual sync registration like working demo
      if (uplotSync) {
        uplotSync.sub(chart);
      }
      
      // Register with sync manager for cleanup
      if (syncKey) {
        syncManager.register(chart, {
          key: syncKey,
          cursor: syncCursor,
          zoom: syncZoom,
          select: syncSelect,
          focus: true,
        });
      }
      
      // Don't set up event handlers when using plugins - they handle it themselves
      if (!memoizedOptions.options.plugins?.length) {
        setupEventHandlers(chart);
      } else {
        console.log('Skipping setupEventHandlers because plugins are present');
      }
      
      // Mark as ready
      setIsReady(true);
      onReady?.(chart);
      
      return chart;
    } catch (error) {
      console.error('Error creating uPlot chart:', error);
      return null;
    }
  }, [
    memoizedOptions,
    data,
    target,
    syncKey,
    syncCursor,
    syncZoom,
    syncSelect,
    syncManager,
    onReady,
    debug,
    uplotSync,
  ]);
  
  // Destroy chart function
  const destroyChart = useCallback((chart: uPlot | null) => {
    if (!chart) return;
    
    try {
      // Manual sync unsubscription like working demo
      if (uplotSync) {
        uplotSync.unsub(chart);
      }
      
      // Unregister from sync manager
      syncManager.unregister(chart);
      
      // Call user destroy handler
      onDestroy?.(chart);
      
      // Destroy the chart
      chart.destroy();
      
      setIsReady(false);
    } catch (error) {
      console.error('Error destroying uPlot chart:', error);
    }
  }, [syncManager, onDestroy, uplotSync]);
  
  // Setup event handlers
  const setupEventHandlers = useCallback((chart: uPlot) => {
    console.log('setupEventHandlers called', { onSetCursor: !!onSetCursor });
    
    // Simple approach - just push our callbacks
    if (onSetSelect) {
      chart.hooks.setSelect = chart.hooks.setSelect || [];
      chart.hooks.setSelect.push(onSetSelect);
    }
    
    if (onSetCursor) {
      console.log('Adding setCursor hook');
      chart.hooks.setCursor = chart.hooks.setCursor || [];
      chart.hooks.setCursor.push(onSetCursor);
    }
    
    if (onSetScale) {
      chart.hooks.setScale = chart.hooks.setScale || [];
      chart.hooks.setScale.push((u, scaleKey) => onSetScale(u, scaleKey));
    }
  }, [onSetSelect, onSetCursor, onSetScale]);
  
  // Main effect for chart lifecycle
  useEffect(() => {
    const chart = createChart();
    chartRef.current = chart;
    
    if (chart) {
      onInit?.(chart);
    }
    
    return () => {
      destroyChart(chartRef.current);
      chartRef.current = null;
    };
  }, [createChart, onInit, destroyChart]);
  
  // Effect for options updates
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    
    const updateType = getOptionsUpdateType(
      (chart as any).opts || {},
      memoizedOptions.options
    );
    
    switch (updateType) {
      case 'none':
        // No update needed
        break;
        
      case 'size':
        // Only size changed, use efficient resize
        chart.setSize({
          width: memoizedOptions.options.width!,
          height: memoizedOptions.options.height!,
        });
        break;
        
      case 'recreate':
        // Full recreation needed
        destroyChart(chart);
        const newChart = createChart();
        chartRef.current = newChart;
        if (newChart) {
          onInit?.(newChart);
        }
        break;
        
      case 'data':
        // Only data-related options changed, redraw
        chart.redraw();
        break;
    }
  }, [memoizedOptions, createChart, destroyChart, onInit]);
  
  // Effect for data updates
  useEffect(() => {
    if (!dataEqual(previousDataRef.current || [], data)) {
      throttledDataUpdate(data, resetScales);
      previousDataRef.current = data;
    }
  }, [data, resetScales, throttledDataUpdate]);
  
  // Remove separate event handler effect - now done during chart creation
  
  // Resize observer effect
  useEffect(() => {
    const observer = new ResizeObserver(debouncedResize);
    const container = containerRef.current;
    
    if (container) {
      observer.observe(container);
    }
    
    return () => {
      observer.disconnect();
    };
  }, [debouncedResize]);
  
  // Public API functions
  const recreateChart = useCallback(() => {
    const chart = chartRef.current;
    destroyChart(chart);
    const newChart = createChart();
    chartRef.current = newChart;
    if (newChart) {
      onInit?.(newChart);
    }
  }, [createChart, destroyChart, onInit]);
  
  const updateData = useCallback((newData: uPlot.AlignedData, resetScales = true) => {
    throttledDataUpdate(newData, resetScales);
    previousDataRef.current = newData;
  }, [throttledDataUpdate]);
  
  const updateOptions = useCallback((newOptions: uPlot.Options) => {
    // This will trigger the options effect
    memoizedOptionsRef.current = memoizeOptions(newOptions);
  }, []);
  
  return {
    chartRef,
    containerRef,
    isReady,
    metrics: metricsRef.current,
    recreateChart,
    updateData,
    updateOptions,
  };
}