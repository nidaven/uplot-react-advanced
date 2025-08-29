import { createContext, useContext, useCallback, useRef, type ReactNode, useState } from 'react';
import type { TimeRange } from '@/types';

interface TimeRangeContextValue {
  ranges: Map<string, TimeRange>;
  setTimeRange: (key: string, range: TimeRange) => void;
  getTimeRange: (key: string) => TimeRange | undefined;
  subscribeToRange: (key: string, callback: (range: TimeRange) => void) => () => void;
  broadcastRangeChange: (key: string, range: TimeRange) => void;
}

const TimeRangeContext = createContext<TimeRangeContextValue | null>(null);

interface TimeRangeProviderProps {
  children: ReactNode;
  defaultRange?: TimeRange;
}

interface RangeSubscription {
  key: string;
  callback: (range: TimeRange) => void;
}

export function TimeRangeProvider({ 
  children, 
  defaultRange = { min: Date.now() - 3600000, max: Date.now() } 
}: TimeRangeProviderProps) {
  const ranges = useRef<Map<string, TimeRange>>(new Map());
  const subscriptions = useRef<Map<string, RangeSubscription[]>>(new Map());
  const [, forceUpdate] = useState({});
  
  const setTimeRange = useCallback((key: string, range: TimeRange) => {
    ranges.current.set(key, range);
    forceUpdate({});
  }, []);
  
  const getTimeRange = useCallback((key: string): TimeRange | undefined => {
    return ranges.current.get(key) || defaultRange;
  }, [defaultRange]);
  
  const subscribeToRange = useCallback((
    key: string, 
    callback: (range: TimeRange) => void
  ): (() => void) => {
    const keySubscriptions = subscriptions.current.get(key) || [];
    const subscription = { key, callback };
    
    keySubscriptions.push(subscription);
    subscriptions.current.set(key, keySubscriptions);
    
    // Return unsubscribe function
    return () => {
      const keySubscriptions = subscriptions.current.get(key) || [];
      const index = keySubscriptions.findIndex(s => s === subscription);
      if (index !== -1) {
        keySubscriptions.splice(index, 1);
        if (keySubscriptions.length === 0) {
          subscriptions.current.delete(key);
        } else {
          subscriptions.current.set(key, keySubscriptions);
        }
      }
    };
  }, []);
  
  const broadcastRangeChange = useCallback((key: string, range: TimeRange) => {
    // Update the stored range
    ranges.current.set(key, range);
    
    // Notify all subscribers
    const keySubscriptions = subscriptions.current.get(key) || [];
    keySubscriptions.forEach(({ callback }) => {
      try {
        callback(range);
      } catch (error) {
        console.error('Error in time range callback:', error);
      }
    });
    
    forceUpdate({});
  }, []);
  
  const contextValue: TimeRangeContextValue = {
    ranges: ranges.current,
    setTimeRange,
    getTimeRange,
    subscribeToRange,
    broadcastRangeChange,
  };
  
  return (
    <TimeRangeContext.Provider value={contextValue}>
      {children}
    </TimeRangeContext.Provider>
  );
}

export function useTimeRange(key: string = 'default'): {
  range: TimeRange | undefined;
  setRange: (range: TimeRange) => void;
  subscribe: (callback: (range: TimeRange) => void) => () => void;
} {
  const context = useContext(TimeRangeContext);
  if (!context) {
    throw new Error('useTimeRange must be used within a TimeRangeProvider');
  }
  
  const { getTimeRange, broadcastRangeChange, subscribeToRange } = context;
  
  return {
    range: getTimeRange(key),
    setRange: (range: TimeRange) => broadcastRangeChange(key, range),
    subscribe: (callback: (range: TimeRange) => void) => subscribeToRange(key, callback),
  };
}

export function useTimeRangeController(key: string = 'default') {
  const context = useContext(TimeRangeContext);
  if (!context) {
    throw new Error('useTimeRangeController must be used within a TimeRangeProvider');
  }
  
  return {
    setRange: (range: TimeRange) => context.broadcastRangeChange(key, range),
    getRange: () => context.getTimeRange(key),
    subscribe: (callback: (range: TimeRange) => void) => context.subscribeToRange(key, callback),
  };
}