# Browser-Based Testing Guide

This guide explains how to run and interact with the browser-based tests for the `UPlotChart` component.

## Running the Development Server

To run the tests, you first need to start the development server. Execute the following command in your terminal:

```bash
npm run dev
```

This will start the Vite development server, and you can access the test dashboard at the URL provided in the terminal (usually `http://localhost:5173`).

## Test Cases

The main application entry point renders the `ComprehensiveTestDashboard`, which includes several test scenarios.

### 1. Streaming Test (Lifecycle and Performance Monitoring)

This test is designed to monitor the component's behavior under a continuous stream of data.

**How to Run:**
1.  Navigate to the test dashboard in your browser.
2.  Click on the **"Streaming Test"** button (with the 🌊 icon).
3.  Click the **"Start Streaming"** button to begin the data stream.

**What to Monitor:**
*   **Logs**: The log panel at the bottom will display lifecycle events (mounts/unmounts) and uPlot events (zoom, selection).
*   **Metrics**: The cards at the top will show the initial render time and real-time memory usage.
*   **Interactivity**: Try zooming and panning the chart while the data is streaming to observe performance.

### 2. Non-Streaming Test (Basic Chart)

The `BasicExample` component serves as a non-streaming test case, demonstrating the chart's behavior with a static dataset. While it is not directly part of the main test dashboard, it is a fundamental example of the component's usage.

**How to Access (for demonstration):**
The `BasicExample` is exported from `examples/index.tsx` and can be integrated into any part of the application for testing. For instance, you could modify `App.tsx` or another component to render it.

### 3. Other Tests

The dashboard also includes other specialized tests:
*   **Stress Test**: Renders the component with a massive dataset.
*   **Automated Tests**: Runs a full suite of regression tests.
*   **Memory Leaks**: Performs memory leak detection.

You can run these tests by clicking the corresponding buttons on the dashboard.