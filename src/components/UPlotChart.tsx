import { forwardRef, useImperativeHandle } from 'react';
import type uPlot from 'uplot';
import type { UPlotChartProps } from '@/types';
import { useUPlot } from '@/hooks/use-uplot';
import { cn } from '@/utils/cn';

export interface UPlotChartRef {
  chart: uPlot | null;
  recreate: () => void;
  updateData: (data: uPlot.AlignedData, resetScales?: boolean) => void;
  updateOptions: (options: uPlot.Options) => void;
}

const UPlotChart = forwardRef<UPlotChartRef, UPlotChartProps>(
  ({
    data,
    options,
    className,
    style,
    onInit,
    onDestroy,
    onReady,
    onSetSelect,
    onSetCursor,
    onSetScale,
    resetScales = true,
    preserveCanvasOnUpdate = true,
    syncKey,
    syncCursor = true,
    syncZoom = true,
    syncSelect = true,
    ...props
  }, ref) => {
    const {
      chartRef,
      containerRef,
      isReady,
      recreateChart,
      updateData,
      updateOptions,
    } = useUPlot({
      data,
      options,
      onInit,
      onDestroy,
      onReady,
      onSetSelect,
      onSetCursor,
      onSetScale,
      resetScales,
      preserveCanvasOnUpdate,
      syncKey,
      syncCursor,
      syncZoom,
      syncSelect,
    });

    // Expose imperative API through ref
    useImperativeHandle(ref, () => ({
      chart: chartRef.current,
      recreate: recreateChart,
      updateData,
      updateOptions,
    }), [chartRef.current, recreateChart, updateData, updateOptions]);

    return (
      <div
        ref={containerRef}
        className={cn('uplot-chart', className)}
        style={style}
        data-ready={isReady}
        {...props}
      />
    );
  }
);

UPlotChart.displayName = 'UPlotChart';

export { UPlotChart };