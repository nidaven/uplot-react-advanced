import type uPlot from 'uplot';
import type { MemoizedOptions } from '@/types';

// Deep comparison utility for uPlot options
export function deepEqual<T>(a: T, b: T): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;
  
  if (typeof a === 'object') {
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    
    if (Array.isArray(a)) {
      if ((a as any[]).length !== (b as any[]).length) return false;
      for (let i = 0; i < (a as any[]).length; i++) {
        if (!deepEqual((a as any[])[i], (b as any[])[i])) return false;
      }
      return true;
    }
    
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!deepEqual((a as any)[key], (b as any)[key])) return false;
    }
    return true;
  }
  
  return false;
}

// Fast hash function for memoization
export function fastHash(obj: any): string {
  const str = JSON.stringify(obj, (_key, value) => {
    // Handle functions by converting to string
    if (typeof value === 'function') {
      return value.toString();
    }
    return value;
  });
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
}

// Options memoization with hash-based comparison
export function memoizeOptions(
  options: uPlot.Options,
  previousMemo?: MemoizedOptions
): MemoizedOptions {
  const hash = fastHash(options);
  
  if (previousMemo && previousMemo.hash === hash) {
    return previousMemo;
  }
  
  return {
    options,
    hash,
    timestamp: Date.now(),
  };
}

// Determine what kind of update is needed for options
export type OptionsUpdateType = 'none' | 'size' | 'data' | 'recreate';

export function getOptionsUpdateType(
  prevOptions: uPlot.Options,
  nextOptions: uPlot.Options
): OptionsUpdateType {
  if (deepEqual(prevOptions, nextOptions)) {
    return 'none';
  }
  
  // Check if only size changed
  const { width: prevWidth, height: prevHeight, ...prevRest } = prevOptions;
  const { width: nextWidth, height: nextHeight, ...nextRest } = nextOptions;
  
  if (
    (prevWidth !== nextWidth || prevHeight !== nextHeight) &&
    deepEqual(prevRest, nextRest)
  ) {
    return 'size';
  }
  
  // Check if changes require full recreation
  const recreateKeys = ['series', 'scales', 'axes', 'plugins', 'hooks'];
  for (const key of recreateKeys) {
    if (!deepEqual((prevOptions as any)[key], (nextOptions as any)[key])) {
      return 'recreate';
    }
  }
  
  return 'data';
}

// Data comparison for efficient updates
export function dataEqual(
  a: uPlot.AlignedData,
  b: uPlot.AlignedData
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  
  return a.every((series: any, idx: number) => {
    const bSeries = b[idx];
    if (series === bSeries) return true;
    if (!series || !bSeries || series.length !== bSeries.length) return false;
    
    return series.every((value: any, i: number) => value === bSeries[i]);
  });
}

// Generate a unique sync key
export function generateSyncKey(): string {
  return `sync-${Math.random().toString(36).substr(2, 9)}`;
}

// Debounce utility for performance
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): T {
  let timeout: NodeJS.Timeout | null = null;
  
  return ((...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

// RAF-based throttle for smooth animations
export function rafThrottle<T extends (...args: any[]) => void>(
  func: T
): T {
  let rafId: number | null = null;
  
  return ((...args: Parameters<T>) => {
    if (rafId) return;
    
    rafId = requestAnimationFrame(() => {
      func(...args);
      rafId = null;
    });
  }) as T;
}

// Convert CSS color to RGBA values
export function parseColor(color: string): [number, number, number, number] {
  const div = document.createElement('div');
  div.style.color = color;
  document.body.appendChild(div);
  const computed = getComputedStyle(div).color;
  document.body.removeChild(div);
  
  const match = computed.match(/rgba?\(([^)]+)\)/);
  if (!match) return [0, 0, 0, 1];
  
  const values = match[1].split(',').map(v => parseFloat(v.trim()));
  return [values[0] || 0, values[1] || 0, values[2] || 0, values[3] || 1];
}

// Format numbers with appropriate precision
export function formatNumber(
  value: number,
  precision?: number,
  useLocale = true
): string {
  if (precision !== undefined) {
    return value.toFixed(precision);
  }
  
  if (useLocale && typeof Intl !== 'undefined') {
    return new Intl.NumberFormat().format(value);
  }
  
  return value.toString();
}

// Time formatting utilities
export function formatTime(timestamp: number, format = 'HH:mm:ss'): string {
  const date = new Date(timestamp * 1000);
  
  switch (format) {
    case 'HH:mm:ss':
      return date.toLocaleTimeString();
    case 'YYYY-MM-DD':
      return date.toLocaleDateString();
    case 'YYYY-MM-DD HH:mm:ss':
      return date.toLocaleString();
    default:
      return date.toISOString();
  }
}

// Re-export data utilities
export { generateTimeSeriesData } from './data';
export type { DataGenerationOptions } from './data';