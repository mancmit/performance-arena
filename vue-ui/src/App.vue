<template>
  <div class="container">
    <div class="header">
      <h1>⚡ Performance Arena</h1>
      <p>Node.js vs .NET Core vs Golang - CPU-Intensive Tasks</p>
    </div>

    <div class="control-panel">
      <h2 style="margin-bottom: 20px; color: #2c3e50;">Test Configuration</h2>
      
      <div class="form-row">
        <div class="form-group">
          <label for="task-type">Task Type</label>
          <select id="task-type" v-model="config.taskType" :disabled="isRunning">
            <option value="fibonacci">Fibonacci (Recursive)</option>
            <option value="sort">Array Sorting</option>
            <option value="prime">Prime Numbers (Sieve)</option>
            <option value="hash">Hash Operations</option>
          </select>
        </div>

        <div class="form-group">
          <label for="requests">Number of Requests</label>
          <input 
            type="number" 
            id="requests" 
            v-model.number="config.requests" 
            min="1" 
            max="1000"
            :disabled="isRunning"
          />
        </div>

        <div class="form-group">
          <label for="concurrency">Concurrent Connections</label>
          <input 
            type="number" 
            id="concurrency" 
            v-model.number="config.concurrency" 
            min="1" 
            max="50"
            :disabled="isRunning"
          />
        </div>
      </div>

      <div class="form-group" v-if="config.taskType === 'fibonacci'">
        <label>Fibonacci N (default: 40)</label>
        <input type="number" v-model.number="config.params.n" min="1" max="45" :disabled="isRunning" />
      </div>

      <div class="form-group" v-if="config.taskType === 'sort'">
        <label>Array Size (default: 100000)</label>
        <input type="number" v-model.number="config.params.size" min="1000" max="1000000" :disabled="isRunning" />
      </div>

      <div class="form-group" v-if="config.taskType === 'prime'">
        <label>Max Number (default: 100000)</label>
        <input type="number" v-model.number="config.params.max" min="1000" max="1000000" :disabled="isRunning" />
      </div>

      <div class="form-group" v-if="config.taskType === 'hash'">
        <label>Iterations (default: 50000)</label>
        <input type="number" v-model.number="config.params.iterations" min="1000" max="100000" :disabled="isRunning" />
      </div>

      <div class="button-group">
        <button class="btn btn-primary" @click="startBenchmark" :disabled="isRunning">
          {{ isRunning ? 'Running...' : 'Start Benchmark' }}
        </button>
        <button class="btn btn-secondary" @click="stopBenchmark" :disabled="!isRunning">
          Stop
        </button>
        <button class="btn btn-export" @click="exportResults" :disabled="!results.length || isRunning">
          Export Results
        </button>
      </div>
    </div>

    <div class="progress-section" v-if="isRunning || progress.total > 0">
      <h3 style="color: #2c3e50; margin-bottom: 10px;">Progress</h3>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }">
          {{ progressPercentage }}%
        </div>
      </div>
      <div class="status" :class="{ running: isRunning, completed: !isRunning && progress.total > 0 }">
        {{ progress.current }} / {{ progress.total }} requests completed
      </div>
    </div>

    <div v-if="error" class="status error">
      {{ error }}
    </div>

    <div class="results-section" v-if="results.length > 0">
      <h2>Results</h2>

      <div class="charts-grid">
        <div class="chart-container">
          <h3>Average Execution Time (ms)</h3>
          <canvas ref="executionChart"></canvas>
        </div>

        <div class="chart-container">
          <h3>Requests Per Second</h3>
          <canvas ref="throughputChart"></canvas>
        </div>

        <div class="chart-container">
          <h3>Average Memory Usage (MB)</h3>
          <canvas ref="memoryChart"></canvas>
        </div>

        <div class="chart-container">
          <h3>P95 Latency (ms)</h3>
          <canvas ref="latencyChart"></canvas>
        </div>
      </div>

      <h3 style="color: #2c3e50; margin-bottom: 15px;">Detailed Metrics</h3>
      <table class="results-table">
        <thead>
          <tr>
            <th>Language</th>
            <th>Avg Time (ms)</th>
            <th>Min Time (ms)</th>
            <th>Max Time (ms)</th>
            <th>P95 (ms)</th>
            <th>Req/sec</th>
            <th>Avg Memory (MB)</th>
            <th>Total Time (s)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="result in results" :key="result.language">
            <td>
              <span class="language-badge" :class="result.language.toLowerCase()">
                {{ result.language }}
              </span>
            </td>
            <td class="metric-value">{{ result.avgTime.toFixed(2) }}</td>
            <td class="metric-value">{{ result.minTime.toFixed(2) }}</td>
            <td class="metric-value">{{ result.maxTime.toFixed(2) }}</td>
            <td class="metric-value">{{ result.p95.toFixed(2) }}</td>
            <td class="metric-value">{{ result.requestsPerSecond.toFixed(2) }}</td>
            <td class="metric-value">{{ result.avgMemoryMB.toFixed(2) }}</td>
            <td class="metric-value">{{ result.totalTime.toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else-if="!isRunning" class="no-results">
      <p>No results yet. Configure and run a benchmark to see the comparison.</p>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { Chart, registerables } from 'chart.js';
import { runBenchmark } from './services/benchmark';

Chart.register(...registerables);

export default {
  name: 'App',
  setup() {
    const config = ref({
      taskType: 'fibonacci',
      requests: 100,
      concurrency: 10,
      params: {
        n: 40,
        size: 100000,
        max: 100000,
        iterations: 50000
      }
    });

    const isRunning = ref(false);
    const results = ref([]);
    const progress = ref({ current: 0, total: 0 });
    const error = ref('');
    
    const executionChart = ref(null);
    const throughputChart = ref(null);
    const memoryChart = ref(null);
    const latencyChart = ref(null);

    let charts = {};

    const progressPercentage = computed(() => {
      if (progress.value.total === 0) return 0;
      return Math.round((progress.value.current / progress.value.total) * 100);
    });

    const startBenchmark = async () => {
      isRunning.value = true;
      error.value = '';
      results.value = [];
      progress.value = { current: 0, total: config.value.requests * 3 };

      try {
        const benchmarkResults = await runBenchmark(
          config.value,
          (current, total) => {
            progress.value = { current, total };
          }
        );
        
        results.value = benchmarkResults;
        updateCharts();
      } catch (err) {
        error.value = `Error: ${err.message}`;
        console.error('Benchmark error:', err);
      } finally {
        isRunning.value = false;
      }
    };

    const stopBenchmark = () => {
      isRunning.value = false;
      error.value = 'Benchmark stopped by user';
    };

    const exportResults = () => {
      const data = {
        config: config.value,
        timestamp: new Date().toISOString(),
        results: results.value
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `benchmark-results-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const updateCharts = () => {
      const languages = results.value.map(r => r.language);
      const colors = {
        'NodeJS': '#68a063',
        'DotNet': '#512bd4',
        'Golang': '#00add8'
      };

      // Destroy old charts
      Object.values(charts).forEach(chart => chart?.destroy());

      // Execution Time Chart
      if (executionChart.value) {
        charts.execution = new Chart(executionChart.value, {
          type: 'bar',
          data: {
            labels: languages,
            datasets: [{
              label: 'Avg Execution Time (ms)',
              data: results.value.map(r => r.avgTime),
              backgroundColor: languages.map(l => colors[l])
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: { display: false }
            }
          }
        });
      }

      // Throughput Chart
      if (throughputChart.value) {
        charts.throughput = new Chart(throughputChart.value, {
          type: 'bar',
          data: {
            labels: languages,
            datasets: [{
              label: 'Requests/sec',
              data: results.value.map(r => r.requestsPerSecond),
              backgroundColor: languages.map(l => colors[l])
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: { display: false }
            }
          }
        });
      }

      // Memory Chart
      if (memoryChart.value) {
        charts.memory = new Chart(memoryChart.value, {
          type: 'bar',
          data: {
            labels: languages,
            datasets: [{
              label: 'Avg Memory (MB)',
              data: results.value.map(r => r.avgMemoryMB),
              backgroundColor: languages.map(l => colors[l])
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: { display: false }
            }
          }
        });
      }

      // Latency Chart
      if (latencyChart.value) {
        charts.latency = new Chart(latencyChart.value, {
          type: 'bar',
          data: {
            labels: languages,
            datasets: [{
              label: 'P95 Latency (ms)',
              data: results.value.map(r => r.p95),
              backgroundColor: languages.map(l => colors[l])
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: { display: false }
            }
          }
        });
      }
    };

    return {
      config,
      isRunning,
      results,
      progress,
      error,
      progressPercentage,
      startBenchmark,
      stopBenchmark,
      exportResults,
      executionChart,
      throughputChart,
      memoryChart,
      latencyChart
    };
  }
};
</script>

