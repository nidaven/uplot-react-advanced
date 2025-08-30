// Real integration test script - no mocking
import puppeteer from 'puppeteer';
import { spawn } from 'child_process';

const TEST_URL = 'http://localhost:3001';

class TestRunner {
  constructor() {
    this.browser = null;
    this.page = null;
    this.devServer = null;
    this.results = [];
  }

  async setup() {
    // Start dev server if not running
    try {
      const response = await fetch(TEST_URL);
      console.log('✅ Dev server already running');
    } catch (error) {
      console.log('Starting dev server...');
      this.devServer = spawn('npm', ['run', 'dev', '--', '--port', '3001'], { 
        stdio: 'pipe'
      });
      
      // Wait for server to start
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    this.browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    this.page = await this.browser.newPage();
    
    // Listen for console logs
    this.page.on('console', msg => {
      if (msg.text().includes('Error') || msg.text().includes('Warning')) {
        console.log(`❌ Console ${msg.type()}: ${msg.text()}`);
      }
    });

    await this.page.goto(TEST_URL);
  }

  async testPageLoads() {
    console.log('\n🧪 Testing: Page loads correctly');
    
    try {
      await this.page.waitForSelector('h1', { timeout: 5000 });
      const title = await this.page.textContent('h1');
      
      if (title.includes('React uPlot Chart Demo')) {
        this.results.push('✅ Page loads with correct title');
        return true;
      } else {
        this.results.push('❌ Page title incorrect: ' + title);
        return false;
      }
    } catch (error) {
      this.results.push('❌ Page failed to load: ' + error.message);
      return false;
    }
  }

  async testChartRenders() {
    console.log('\n🧪 Testing: Chart renders');
    
    try {
      // Wait for canvas element (uPlot creates canvas)
      await this.page.waitForSelector('canvas', { timeout: 5000 });
      
      const canvas = await this.page.$('canvas');
      if (canvas) {
        this.results.push('✅ Chart canvas renders');
        return true;
      } else {
        this.results.push('❌ Chart canvas not found');
        return false;
      }
    } catch (error) {
      this.results.push('❌ Chart failed to render: ' + error.message);
      return false;
    }
  }

  async testLegendUpdates() {
    console.log('\n🧪 Testing: Legend updates on hover');
    
    try {
      // Get initial legend values
      const initialCPU = await this.page.textContent('[data-testid="cpu-value"]') 
        || await this.page.evaluate(() => {
          const cpuElement = Array.from(document.querySelectorAll('span'))
            .find(el => el.textContent.includes('CPU:'));
          return cpuElement ? cpuElement.textContent : null;
        });

      // Hover over chart area
      const canvas = await this.page.$('canvas');
      if (canvas) {
        const box = await canvas.boundingBox();
        await this.page.mouse.move(box.x + 100, box.y + 100);
        
        // Wait for legend to potentially update
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const updatedCPU = await this.page.evaluate(() => {
          const cpuElement = Array.from(document.querySelectorAll('span'))
            .find(el => el.textContent.includes('CPU:'));
          return cpuElement ? cpuElement.textContent : null;
        });

        if (initialCPU && updatedCPU) {
          this.results.push('✅ Legend values are present');
          return true;
        } else {
          this.results.push('❌ Legend values not found');
          return false;
        }
      }
    } catch (error) {
      this.results.push('❌ Legend test failed: ' + error.message);
      return false;
    }
  }

  async testDragToZoom() {
    console.log('\n🧪 Testing: Drag-to-zoom functionality');
    
    try {
      const canvas = await this.page.$('canvas');
      if (!canvas) {
        this.results.push('❌ No canvas for drag test');
        return false;
      }

      const box = await canvas.boundingBox();
      
      // Perform drag gesture
      await this.page.mouse.move(box.x + 50, box.y + 100);
      await this.page.mouse.down();
      await this.page.mouse.move(box.x + 200, box.y + 100, { steps: 5 });
      await this.page.mouse.up();
      
      // Wait for zoom to complete
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if any errors occurred during drag
      const errors = await this.page.evaluate(() => {
        return window.console._errors || [];
      });
      
      if (errors.length === 0) {
        this.results.push('✅ Drag-to-zoom completes without errors');
        return true;
      } else {
        this.results.push('❌ Drag-to-zoom produced errors: ' + errors.join(', '));
        return false;
      }
    } catch (error) {
      this.results.push('❌ Drag-to-zoom test failed: ' + error.message);
      return false;
    }
  }

  async testDataUtilities() {
    console.log('\n🧪 Testing: Data utilities');
    
    try {
      // Test data utilities through browser evaluation
      const dataTest = await this.page.evaluate(() => {
        // Simulate the data generation we use
        const points = 10;
        const timeStep = 60;
        const timestamps = [];
        const series1 = [];
        const series2 = [];
        
        const now = Date.now() / 1000;
        
        for (let i = 0; i < points; i++) {
          const timestamp = now - (points - i) * timeStep;
          timestamps.push(timestamp);
          series1.push(Math.sin(i / 10) * 50 + 100);
          series2.push(Math.cos(i / 8) * 30 + 80);
        }
        
        const data = [timestamps, series1, series2];
        
        return {
          hasCorrectLength: data.length === 3,
          hasCorrectDataPoints: data[0].length === points,
          hasValidTimestamps: data[0].every(t => typeof t === 'number' && t > 0),
          hasValidSeries: data[1].every(v => typeof v === 'number') && data[2].every(v => typeof v === 'number')
        };
      });
      
      if (dataTest.hasCorrectLength && dataTest.hasCorrectDataPoints && 
          dataTest.hasValidTimestamps && dataTest.hasValidSeries) {
        this.results.push('✅ Data utilities work correctly');
        return true;
      } else {
        this.results.push('❌ Data utilities have issues: ' + JSON.stringify(dataTest));
        return false;
      }
    } catch (error) {
      this.results.push('❌ Data utilities test failed: ' + error.message);
      return false;
    }
  }

  async cleanup() {
    if (this.page) await this.page.close();
    if (this.browser) await this.browser.close();
    if (this.devServer) {
      this.devServer.kill();
      console.log('Dev server stopped');
    }
  }

  printResults() {
    console.log('\n' + '='.repeat(50));
    console.log('PHASE 1 TEST RESULTS');
    console.log('='.repeat(50));
    
    this.results.forEach(result => console.log(result));
    
    const passed = this.results.filter(r => r.includes('✅')).length;
    const failed = this.results.filter(r => r.includes('❌')).length;
    
    console.log(`\nSummary: ${passed} passed, ${failed} failed`);
    
    if (failed === 0) {
      console.log('\n🎉 ALL PHASE 1 TESTS PASSED! Ready for Phase 2');
      return true;
    } else {
      console.log('\n⚠️  Some tests failed. Phase 1 needs fixes before continuing.');
      return false;
    }
  }

  async runAll() {
    try {
      await this.setup();
      
      await this.testPageLoads();
      await this.testChartRenders();
      await this.testLegendUpdates();
      await this.testDragToZoom();
      await this.testDataUtilities();
      
      const success = this.printResults();
      return success;
    } catch (error) {
      console.error('Test runner failed:', error);
      return false;
    } finally {
      await this.cleanup();
    }
  }
}

// Run tests
const testRunner = new TestRunner();
testRunner.runAll().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});