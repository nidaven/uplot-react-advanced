import { useEffect, useRef, useMemo } from 'react';
import uPlot from 'uplot';
import type { ChartProps } from '../../types/chart';
import { configurePlugins } from './plugins';

// Ultra-minimal React wrapper that creates chart ONCE and never touches it again
export function Chart({ 
  data, 
  options, 
  onCursorChange,
  // Phase 2.2: Plugin Configuration Props
  plugins = [],
  enableDragZoom = true,
  enableCursor = true,
  pluginConfig = {},
  disableBuiltinPlugins = false,
  pluginOrder = 'append'
}: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<uPlot | null>(null);
  const mountedRef = useRef(false);
  
  // Create stable callback ref for onCursorChange to avoid recreating plugins
  const onCursorChangeRef = useRef(onCursorChange);
  onCursorChangeRef.current = onCursorChange;
  
  // Configure plugins using the new plugin system
  const configuredPlugins = useMemo(() => {
    return configurePlugins({
      onCursorChange,
      enableDragZoom,
      enableCursor,
      pluginConfig,
      customPlugins: plugins,
      disableBuiltins: disableBuiltinPlugins,
      pluginOrder
    });
  }, [
    !!onCursorChange, // Only depend on existence, not the function itself
    enableDragZoom,
    enableCursor,
    pluginConfig,
    plugins,
    disableBuiltinPlugins,
    pluginOrder
  ]);
  
  // Create final options with configured plugins
  const finalOptions = useMemo(() => {
    const originalPlugins = options.plugins || [];
    
    // If no configured plugins, preserve original options exactly UNLESS disableBuiltinPlugins is true
    if (configuredPlugins.length === 0 && !disableBuiltinPlugins) {
      return options;
    }
    
    // If configured plugins exist or builtin plugins disabled, merge them
    const allPlugins = [...originalPlugins, ...configuredPlugins];
    
    return {
      ...options,
      plugins: allPlugins
    };
  }, [options, configuredPlugins, disableBuiltinPlugins]);

  useEffect(() => {
    console.log('Effect running', { 
      hasContainer: !!containerRef.current, 
      mounted: mountedRef.current,
      hasData: !!data?.length,
      hasOptions: !!options
    });
    
    if (!containerRef.current) {
      console.log('No container ref');
      return;
    }
    
    if (mountedRef.current) {
      console.log('Already mounted');
      return;
    }
    
    try {
      console.log('Creating chart with data:', data.length, 'series');
      // Create chart exactly once, never recreate
      const chart = new uPlot(finalOptions, data, containerRef.current);
      chartRef.current = chart;
      mountedRef.current = true;
      
      console.log('Chart created successfully');
    } catch (error) {
      console.error('Error creating chart:', error);
    }

    return () => {
      if (chartRef.current) {
        console.log('Destroying chart');
        chartRef.current.destroy();
        chartRef.current = null;
        mountedRef.current = false; // Reset so it can be created again
      }
    };
  }, []); // Completely empty deps - never recreate

  return <div ref={containerRef} />;
}