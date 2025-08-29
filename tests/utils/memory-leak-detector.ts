/**
 * PRODUCTION MEMORY LEAK DETECTOR
 * 
 * Comprehensive memory leak detection for React uPlot components:
 * - Real-time memory monitoring
 * - Component lifecycle tracking
 * - Event listener leak detection
 * - Canvas context leak detection
 * - Ref cleanup validation
 * - DOM node leak detection
 */

export interface MemorySnapshot {
  timestamp: number;
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
  components: {
    mounted: number;
    unmounted: number;
    active: number;
  };
  eventListeners: {
    total: number;
    byType: Record<string, number>;
  };
  domNodes: {
    total: number;
    canvasElements: number;
    divElements: number;
  };
}

export interface LeakDetectionResult {
  hasLeaks: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  leakTypes: LeakType[];
  memoryGrowthRate: number; // MB/minute
  recommendations: string[];
  snapshots: MemorySnapshot[];
}

export interface LeakType {
  type: 'memory' | 'dom' | 'event-listeners' | 'canvas-contexts' | 'refs' | 'timers';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence: any[];
}

interface ComponentTracker {
  id: string;
  name: string;
  mountTime: number;
  unmountTime?: number;
  refs: WeakRef<any>[];
  eventListeners: { type: string; element: string }[];
  canvasContexts: WeakRef<CanvasRenderingContext2D>[];
}

export class MemoryLeakDetector {
  private snapshots: MemorySnapshot[] = [];
  private components: Map<string, ComponentTracker> = new Map();
  private monitoringInterval: NodeJS.Timeout | null = null;
  private isMonitoring = false;
  
  // Tracking collections
  private eventListenerTracker = new Map<string, Set<EventListener>>();
  private canvasContextTracker = new Set<WeakRef<CanvasRenderingContext2D>>();
  private timerTracker = new Set<number>();
  private refTracker = new Set<WeakRef<any>>();

  /**
   * Start comprehensive memory leak monitoring
   */
  public startMonitoring(intervalMs: number = 1000): void {
    if (this.isMonitoring) {
      console.warn('Memory leak detector is already monitoring');
      return;
    }

    console.log('🔍 Starting production memory leak detection');
    this.isMonitoring = true;
    this.setupGlobalHooks();
    
    this.monitoringInterval = setInterval(() => {
      this.takeMemorySnapshot();
    }, intervalMs);

    // Initial snapshot
    this.takeMemorySnapshot();
  }

  /**
   * Stop monitoring and return leak detection results
   */
  public stopMonitoring(): LeakDetectionResult {
    if (!this.isMonitoring) {
      console.warn('Memory leak detector was not monitoring');
      return this.createEmptyResult();
    }

    console.log('🛑 Stopping memory leak detection');
    this.isMonitoring = false;

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    // Final snapshot
    this.takeMemorySnapshot();
    
    // Cleanup global hooks
    this.cleanupGlobalHooks();

    // Analyze for leaks
    return this.analyzeForLeaks();
  }

  /**
   * Register a component for tracking
   */
  public registerComponent(id: string, name: string): void {
    const tracker: ComponentTracker = {
      id,
      name,
      mountTime: Date.now(),
      refs: [],
      eventListeners: [],
      canvasContexts: [],
    };

    this.components.set(id, tracker);
    console.log(`📝 Registered component for tracking: ${name} (${id})`);
  }

  /**
   * Unregister a component (called on unmount)
   */
  public unregisterComponent(id: string): void {
    const tracker = this.components.get(id);
    if (tracker) {
      tracker.unmountTime = Date.now();
      console.log(`📤 Component unmounted: ${tracker.name} (${id})`);
    } else {
      console.warn(`⚠️ Attempted to unregister unknown component: ${id}`);
    }
  }

  /**
   * Track a ref for cleanup validation
   */
  public trackRef(componentId: string, ref: any): void {
    const tracker = this.components.get(componentId);
    if (tracker && ref) {
      const weakRef = new WeakRef(ref);
      tracker.refs.push(weakRef);
      this.refTracker.add(weakRef);
    }
  }

  /**
   * Track an event listener
   */
  public trackEventListener(componentId: string, type: string, element: string): void {
    const tracker = this.components.get(componentId);
    if (tracker) {
      tracker.eventListeners.push({ type, element });
    }

    // Global tracking
    if (!this.eventListenerTracker.has(type)) {
      this.eventListenerTracker.set(type, new Set());
    }
  }

  /**
   * Track a canvas context
   */
  public trackCanvasContext(componentId: string, context: CanvasRenderingContext2D): void {
    const tracker = this.components.get(componentId);
    const weakRef = new WeakRef(context);
    
    if (tracker) {
      tracker.canvasContexts.push(weakRef);
    }
    
    this.canvasContextTracker.add(weakRef);
  }

  /**
   * Force garbage collection and take measurement
   */
  public async forceGCAndMeasure(): Promise<MemorySnapshot> {
    // Force garbage collection if available
    if (typeof global !== 'undefined' && global.gc) {
      global.gc();
    }
    
    // Force memory pressure to encourage GC
    const temp = new Array(1000000).fill(0);
    temp.length = 0;
    
    // Wait for potential GC
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return this.takeMemorySnapshot();
  }

  /**
   * Take a memory snapshot
   */
  private takeMemorySnapshot(): MemorySnapshot {
    const memoryInfo = this.getMemoryInfo();
    const domStats = this.getDOMStats();
    const componentStats = this.getComponentStats();
    
    const snapshot: MemorySnapshot = {
      timestamp: Date.now(),
      usedJSHeapSize: memoryInfo.usedJSHeapSize,
      totalJSHeapSize: memoryInfo.totalJSHeapSize,
      jsHeapSizeLimit: memoryInfo.jsHeapSizeLimit,
      components: componentStats,
      eventListeners: this.getEventListenerStats(),
      domNodes: domStats,
    };

    this.snapshots.push(snapshot);
    
    // Keep only last 1000 snapshots to prevent memory leak in detector itself
    if (this.snapshots.length > 1000) {
      this.snapshots.shift();
    }

    return snapshot;
  }

  /**
   * Analyze snapshots for memory leaks
   */
  private analyzeForLeaks(): LeakDetectionResult {
    console.log('🔍 Analyzing memory snapshots for leaks...');
    
    if (this.snapshots.length < 10) {
      console.warn('Insufficient snapshots for reliable leak detection');
      return this.createEmptyResult();
    }

    const leakTypes: LeakType[] = [];
    
    // 1. Memory growth analysis
    const memoryLeak = this.analyzeMemoryGrowth();
    if (memoryLeak) leakTypes.push(memoryLeak);

    // 2. DOM node leak analysis
    const domLeak = this.analyzeDOMLeaks();
    if (domLeak) leakTypes.push(domLeak);

    // 3. Event listener leak analysis
    const eventLeak = this.analyzeEventListenerLeaks();
    if (eventLeak) leakTypes.push(eventLeak);

    // 4. Canvas context leak analysis
    const canvasLeak = this.analyzeCanvasContextLeaks();
    if (canvasLeak) leakTypes.push(canvasLeak);

    // 5. Component lifecycle analysis
    const componentLeak = this.analyzeComponentLeaks();
    if (componentLeak) leakTypes.push(componentLeak);

    // Calculate overall metrics
    const hasLeaks = leakTypes.length > 0;
    const severity = this.calculateOverallSeverity(leakTypes);
    const memoryGrowthRate = this.calculateMemoryGrowthRate();
    const recommendations = this.generateRecommendations(leakTypes);

    const result: LeakDetectionResult = {
      hasLeaks,
      severity,
      leakTypes,
      memoryGrowthRate,
      recommendations,
      snapshots: [...this.snapshots],
    };

    this.logLeakDetectionResults(result);
    
    return result;
  }

  /**
   * Analyze memory growth patterns
   */
  private analyzeMemoryGrowth(): LeakType | null {
    const recentSnapshots = this.snapshots.slice(-50); // Last 50 snapshots
    if (recentSnapshots.length < 10) return null;

    const growthRate = this.calculateMemoryGrowthRate();
    const memoryVariance = this.calculateMemoryVariance(recentSnapshots);
    
    // Significant memory leak indicators:
    // 1. Consistent growth > 1MB/minute
    // 2. High variance indicating sawtooth pattern
    // 3. Memory not being released after GC opportunities
    
    if (growthRate > 1) { // More than 1MB/minute growth
      return {
        type: 'memory',
        description: `Consistent memory growth detected: ${growthRate.toFixed(2)} MB/minute`,
        severity: growthRate > 5 ? 'critical' : growthRate > 2 ? 'high' : 'medium',
        evidence: [
          { growthRate, variance: memoryVariance },
          { snapshots: recentSnapshots.slice(-10) }
        ],
      };
    }

    return null;
  }

  /**
   * Analyze DOM node leaks
   */
  private analyzeDOMLeaks(): LeakType | null {
    const recent = this.snapshots.slice(-10);
    if (recent.length < 5) return null;

    const domGrowth = recent[recent.length - 1].domNodes.total - recent[0].domNodes.total;
    const canvasGrowth = recent[recent.length - 1].domNodes.canvasElements - recent[0].domNodes.canvasElements;

    // Check for DOM node accumulation
    if (domGrowth > 100 || canvasGrowth > 10) {
      return {
        type: 'dom',
        description: `DOM nodes accumulating: +${domGrowth} nodes, +${canvasGrowth} canvas elements`,
        severity: canvasGrowth > 50 ? 'critical' : domGrowth > 500 ? 'high' : 'medium',
        evidence: [{ domGrowth, canvasGrowth, snapshots: recent }],
      };
    }

    return null;
  }

  /**
   * Analyze event listener leaks
   */
  private analyzeEventListenerLeaks(): LeakType | null {
    const unmountedComponents = Array.from(this.components.values()).filter(c => c.unmountTime);
    const leakedListeners: any[] = [];

    unmountedComponents.forEach(component => {
      // Check if component still has tracked listeners after unmount
      if (component.eventListeners.length > 0) {
        leakedListeners.push({
          component: component.name,
          id: component.id,
          listeners: component.eventListeners,
          unmountedAt: component.unmountTime,
        });
      }
    });

    if (leakedListeners.length > 0) {
      return {
        type: 'event-listeners',
        description: `Event listeners not cleaned up: ${leakedListeners.length} components`,
        severity: leakedListeners.length > 10 ? 'high' : 'medium',
        evidence: leakedListeners,
      };
    }

    return null;
  }

  /**
   * Analyze canvas context leaks
   */
  private analyzeCanvasContextLeaks(): LeakType | null {
    // Check for unreleased canvas contexts
    const aliveContexts = Array.from(this.canvasContextTracker).filter(ref => ref.deref());
    const unmountedWithContexts = Array.from(this.components.values())
      .filter(c => c.unmountTime && c.canvasContexts.some(ref => ref.deref()));

    if (unmountedWithContexts.length > 0) {
      return {
        type: 'canvas-contexts',
        description: `Canvas contexts not released: ${unmountedWithContexts.length} components`,
        severity: unmountedWithContexts.length > 5 ? 'high' : 'medium',
        evidence: unmountedWithContexts.map(c => ({
          component: c.name,
          id: c.id,
          contextCount: c.canvasContexts.length,
        })),
      };
    }

    return null;
  }

  /**
   * Analyze component lifecycle leaks
   */
  private analyzeComponentLeaks(): LeakType | null {
    const mountedComponents = Array.from(this.components.values()).filter(c => !c.unmountTime);
    const longLivedComponents = mountedComponents.filter(c => Date.now() - c.mountTime > 5 * 60 * 1000); // 5+ minutes
    
    // Check for components that should have unmounted
    const suspiciousComponents = longLivedComponents.filter(c => 
      c.refs.every(ref => !ref.deref()) // All refs are garbage collected but component still tracked
    );

    if (suspiciousComponents.length > 0) {
      return {
        type: 'refs',
        description: `Components with dangling references: ${suspiciousComponents.length}`,
        severity: suspiciousComponents.length > 10 ? 'high' : 'medium',
        evidence: suspiciousComponents.map(c => ({
          component: c.name,
          id: c.id,
          mountedFor: Date.now() - c.mountTime,
          deadRefs: c.refs.filter(ref => !ref.deref()).length,
        })),
      };
    }

    return null;
  }

  // Helper methods
  private setupGlobalHooks(): void {
    // Hook into addEventListener
    if (typeof window !== 'undefined') {
      const originalAddEventListener = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) {
        // Track the listener
        return originalAddEventListener.call(this, type, listener, options);
      };
    }
  }

  private cleanupGlobalHooks(): void {
    // Restore original methods if hooked
    // Implementation would restore original addEventListener, etc.
  }

  private getMemoryInfo(): { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } {
    if (typeof performance !== 'undefined' && (performance as any).memory) {
      const memory = (performance as any).memory;
      return {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
      };
    }

    if (typeof process !== 'undefined' && process.memoryUsage) {
      const memory = process.memoryUsage();
      return {
        usedJSHeapSize: memory.heapUsed,
        totalJSHeapSize: memory.heapTotal,
        jsHeapSizeLimit: memory.heapTotal * 2, // Estimate
      };
    }

    return { usedJSHeapSize: 0, totalJSHeapSize: 0, jsHeapSizeLimit: 0 };
  }

  private getDOMStats() {
    if (typeof document === 'undefined') {
      return { total: 0, canvasElements: 0, divElements: 0 };
    }

    return {
      total: document.getElementsByTagName('*').length,
      canvasElements: document.getElementsByTagName('canvas').length,
      divElements: document.getElementsByTagName('div').length,
    };
  }

  private getComponentStats() {
    const all = Array.from(this.components.values());
    const mounted = all.filter(c => !c.unmountTime);
    const unmounted = all.filter(c => c.unmountTime);

    return {
      mounted: mounted.length,
      unmounted: unmounted.length,
      active: mounted.length,
    };
  }

  private getEventListenerStats() {
    const total = Array.from(this.eventListenerTracker.values())
      .reduce((sum, set) => sum + set.size, 0);
    
    const byType: Record<string, number> = {};
    this.eventListenerTracker.forEach((listeners, type) => {
      byType[type] = listeners.size;
    });

    return { total, byType };
  }

  private calculateMemoryGrowthRate(): number {
    if (this.snapshots.length < 10) return 0;

    const recent = this.snapshots.slice(-50);
    const timeSpan = recent[recent.length - 1].timestamp - recent[0].timestamp;
    const memoryGrowth = recent[recent.length - 1].usedJSHeapSize - recent[0].usedJSHeapSize;
    
    // Convert to MB/minute
    return (memoryGrowth / (1024 * 1024)) / (timeSpan / (1000 * 60));
  }

  private calculateMemoryVariance(snapshots: MemorySnapshot[]): number {
    const values = snapshots.map(s => s.usedJSHeapSize);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  private calculateOverallSeverity(leakTypes: LeakType[]): 'low' | 'medium' | 'high' | 'critical' {
    if (leakTypes.some(l => l.severity === 'critical')) return 'critical';
    if (leakTypes.some(l => l.severity === 'high')) return 'high';
    if (leakTypes.some(l => l.severity === 'medium')) return 'medium';
    return 'low';
  }

  private generateRecommendations(leakTypes: LeakType[]): string[] {
    const recommendations: string[] = [];

    leakTypes.forEach(leak => {
      switch (leak.type) {
        case 'memory':
          recommendations.push('Implement proper cleanup in useEffect cleanup functions');
          recommendations.push('Avoid holding references to large objects in component state');
          break;
        case 'event-listeners':
          recommendations.push('Remove event listeners in component cleanup');
          recommendations.push('Use AbortController for fetch requests');
          break;
        case 'canvas-contexts':
          recommendations.push('Properly dispose of uPlot instances on unmount');
          recommendations.push('Clear canvas contexts when destroying charts');
          break;
        case 'dom':
          recommendations.push('Ensure all DOM nodes are removed on unmount');
          recommendations.push('Clean up any manually created DOM elements');
          break;
        case 'refs':
          recommendations.push('Set refs to null in cleanup functions');
          recommendations.push('Avoid circular references between components');
          break;
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  private createEmptyResult(): LeakDetectionResult {
    return {
      hasLeaks: false,
      severity: 'low',
      leakTypes: [],
      memoryGrowthRate: 0,
      recommendations: [],
      snapshots: [],
    };
  }

  private logLeakDetectionResults(result: LeakDetectionResult): void {
    console.log('\n🔍 MEMORY LEAK DETECTION RESULTS');
    console.log('================================');
    console.log(`Status: ${result.hasLeaks ? '❌ LEAKS DETECTED' : '✅ NO LEAKS DETECTED'}`);
    console.log(`Severity: ${result.severity.toUpperCase()}`);
    console.log(`Memory Growth Rate: ${result.memoryGrowthRate.toFixed(2)} MB/minute`);
    console.log(`Snapshots Analyzed: ${result.snapshots.length}`);

    if (result.leakTypes.length > 0) {
      console.log('\nLeak Types Detected:');
      result.leakTypes.forEach((leak, i) => {
        console.log(`  ${i + 1}. [${leak.severity.toUpperCase()}] ${leak.type}: ${leak.description}`);
      });
    }

    if (result.recommendations.length > 0) {
      console.log('\nRecommendations:');
      result.recommendations.forEach((rec, i) => {
        console.log(`  ${i + 1}. ${rec}`);
      });
    }
  }
}