# Gradual Improvement Plan: Minimal → Shadcn/UI Style Composition

## Current Working State ✅
- Minimal React wrapper with single effect
- uPlot plugins for cursor tracking  
- Drag-to-zoom works perfectly
- Custom legend updates work
- No complex lifecycle management
- Chart created once and never touched

## Target: Shadcn/UI Style Composition + Providers Pattern

### Core Principles
1. **Composable components** - `<Chart>`, `<Legend>`, `<Toolbar>` etc.
2. **Provider pattern** - Context for shared state
3. **Declarative API** - Clean, intuitive component structure
4. **TypeScript first** - Proper interfaces and type safety
5. **Flexible configuration** - Support multiple use cases
6. **Multi-chart support** - Charts that can share state/sync

---

## Step-by-Step Implementation Plan

### Phase 1: Foundation (Lowest Risk)

#### Step 1.1: File Organization
- **Risk Level**: 🟢 Very Low
- **Goal**: Clean up file structure without changing logic
- **Changes**:
  - Move `MinimalUPlot` to `src/components/Chart/Chart.tsx`
  - Move data generation to `src/utils/data.ts`  
  - Create proper exports
- **Test**: Should work identically
- **Why safe**: No logic changes, just file organization

#### Step 1.2: TypeScript Interfaces
- **Risk Level**: 🟢 Very Low  
- **Goal**: Add type safety without changing behavior
- **Changes**:
  - Define `ChartProps`, `ChartData`, `ChartOptions` interfaces
  - Add proper typing to existing components
  - No runtime changes
- **Test**: Should work identically
- **Why safe**: Only adds type information

#### Step 1.3: Extract Data Utilities
- **Risk Level**: 🟢 Low
- **Goal**: Make data generation reusable
- **Changes**:
  - Move data generation to utility functions
  - Keep same data structure/format
  - Same useState pattern
- **Test**: Should work identically  
- **Why safe**: Same data, just different location

---

### Phase 2: Component Separation (Medium Risk)

#### Step 2.1: Split Chart and Legend Components
- **Risk Level**: 🟡 Medium
- **Goal**: Separate concerns while keeping same state
- **Changes**:
  ```tsx
  function ChartDemo() {
    const [cursorIndex, setCursorIndex] = useState(null);
    const data = generateData();
    
    return (
      <div>
        <Chart data={data} onCursorChange={setCursorIndex} />
        <Legend data={data} cursorIndex={cursorIndex} />
      </div>
    );
  }
  ```
- **Test**: Check if prop passing breaks drag-to-zoom
- **Risk factors**: 
  - Props passing might cause re-renders
  - onCursorChange callback might interfere with drag
- **Fallback**: Keep everything in single component if this breaks

#### Step 2.2: Add Plugin Configuration Props
- **Risk Level**: 🟡 Medium
- **Goal**: Make plugins configurable
- **Changes**:
  - Allow custom plugins via props
  - Plugin factory functions
  - Keep default cursor plugin
- **Test**: Ensure custom plugins don't break drag
- **Risk factors**: Dynamic plugin creation might cause instability

---

### Phase 3: Context Provider Pattern (Medium-High Risk)

#### Step 3.1: Basic Context Provider
- **Risk Level**: 🟡 Medium-High
- **Goal**: Centralize state management
- **Changes**:
  ```tsx
  function ChartProvider({ children }) {
    const [cursorIndex, setCursorIndex] = useState(null);
    const data = generateData();
    
    return (
      <ChartContext.Provider value={{ data, cursorIndex, setCursorIndex }}>
        {children}
      </ChartContext.Provider>
    );
  }
  
  function App() {
    return (
      <ChartProvider>
        <Chart />
        <Legend />
      </ChartProvider>
    );
  }
  ```
- **Test**: Critical test point - context updates might break drag
- **Risk factors**:
  - Context value changes cause all consumers to re-render
  - Chart re-renders during drag might break uPlot state
- **Mitigation**: Use stable context value patterns

#### Step 3.2: Optimize Context Updates
- **Risk Level**: 🟡 Medium-High
- **Goal**: Prevent unnecessary re-renders
- **Changes**:
  - Split context into data + actions
  - Use useMemo for context values
  - useCallback for actions
- **Test**: Verify drag still works with optimized context
- **Risk factors**: Complex memoization might introduce bugs

---

### Phase 4: Hook Abstraction (Medium-High Risk)

#### Step 4.1: Create Data Hooks
- **Risk Level**: 🟡 Medium-High
- **Goal**: Abstract data access into hooks
- **Changes**:
  ```tsx
  const useChartData = () => useContext(ChartDataContext);
  const useCursor = () => useContext(CursorContext);
  const useChartActions = () => useContext(ActionsContext);
  ```
- **Test**: Hook usage might trigger different re-render patterns
- **Risk factors**: Hook dependencies might cause cascading updates

#### Step 4.2: Custom Chart Hook
- **Risk Level**: 🔴 High
- **Goal**: Abstract chart creation logic
- **Changes**:
  - Create `useChart()` hook
  - Encapsulate chart lifecycle
  - **WARNING**: This is similar to our broken `useUPlot` hook
- **Test**: Critical - this is where our original implementation failed
- **Risk factors**: 
  - Complex lifecycle management
  - Effect dependencies
  - Chart recreation on prop changes

---

### Phase 5: Multi-Chart Support (High Risk)

#### Step 5.1: Chart Registration System
- **Risk Level**: 🔴 High
- **Goal**: Support multiple charts
- **Changes**:
  - Chart registry in context
  - Unique chart IDs
  - Shared state management
- **Test**: Multiple charts might interfere with drag events
- **Risk factors**: Event handling conflicts between charts

#### Step 5.2: Advanced Composition
- **Risk Level**: 🔴 High
- **Goal**: Full composable API
- **Changes**:
  ```tsx
  <ChartProvider>
    <ChartContainer>
      <Chart id="chart1" />
      <Toolbar>
        <ZoomButton />
        <ResetButton />
      </Toolbar>
    </ChartContainer>
    <Legend chartId="chart1" />
  </ChartProvider>
  ```
- **Test**: Complex component tree might break event propagation

---

### Phase 6: Synchronization (Highest Risk)

#### Step 6.1: Basic Sync System
- **Risk Level**: 🔴 Very High
- **Goal**: Multi-chart synchronization
- **Changes**:
  - Sync context
  - Cross-chart communication
  - **WARNING**: This is what completely broke our original version
- **Test**: This is likely where everything will break
- **Risk factors**: Our entire original approach failed here

---

## Testing Strategy

### After Each Step:
1. **Drag-to-zoom test**: Can you drag horizontally to zoom?
2. **Legend updates test**: Does legend update on hover?
3. **Performance test**: Any lag or stuttering?
4. **Console errors**: Any new errors or warnings?
5. **Comparison test**: Does it still work like the minimal version?

### Regression Testing:
- Always compare against the working minimal version
- If anything breaks, immediately revert and analyze
- Document exactly what change broke the functionality

### Success Criteria:
- ✅ Drag-to-zoom works
- ✅ Legend updates work  
- ✅ No performance degradation
- ✅ Clean, composable API
- ✅ Type safety
- ✅ Provider pattern implemented

---

## Expected Failure Points

### Most Likely to Fail:
1. **Step 3.1**: Context provider causing re-renders during drag
2. **Step 4.2**: Custom chart hook recreating charts
3. **Step 6.1**: Synchronization breaking drag events

### Mitigation Strategies:
1. **Stable references**: Use useCallback, useMemo extensively
2. **Minimal re-renders**: Split contexts, optimize updates
3. **Escape hatches**: Allow direct chart access when needed
4. **Gradual rollbacks**: Easy path back to working state

---

## Success Metrics

### Technical:
- Drag-to-zoom latency < 16ms
- No unnecessary re-renders during drag
- Plugin system works seamlessly
- Type safety without runtime cost

### API Quality:
- Intuitive component composition
- Clear separation of concerns  
- Flexible configuration options
- Easy to extend and customize

The key insight: **We have a working foundation**. Each step should be minimal, testable, and easily reversible. The moment drag-to-zoom breaks, we stop and analyze exactly what caused it.