import type { ReactNode } from 'react';
import { UPlotSyncProvider } from '@/context/sync-context';
import { TimeRangeProvider } from '@/context/time-range-context';
import type { TimeRange } from '@/types';

interface UPlotProviderProps {
  children: ReactNode;
  defaultTimeRange?: TimeRange;
}

/**
 * Root provider that combines sync management and time range control.
 * Wrap your application or chart section with this provider.
 */
export function UPlotProvider({ 
  children, 
  defaultTimeRange 
}: UPlotProviderProps) {
  return (
    <UPlotSyncProvider>
      <TimeRangeProvider defaultRange={defaultTimeRange}>
        {children}
      </TimeRangeProvider>
    </UPlotSyncProvider>
  );
}