import axios from 'axios';

const SERVICES = {
  nodejs: 'http://localhost:3001',
  dotnet: 'http://localhost:3002',
  golang: 'http://localhost:3003'
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function makeRequest(url, params) {
  const start = performance.now();
  try {
    const response = await axios.get(url, { 
      params,
      timeout: 60000 // 60 second timeout
    });
    const end = performance.now();
    return {
      success: true,
      time: end - start,
      data: response.data
    };
  } catch (error) {
    const end = performance.now();
    return {
      success: false,
      time: end - start,
      error: error.message
    };
  }
}

async function benchmarkService(serviceName, baseUrl, endpoint, params, requests, concurrency) {
  const url = `${baseUrl}/api/${endpoint}`;
  const results = [];
  const startTime = performance.now();
  
  // Run requests with concurrency control
  for (let i = 0; i < requests; i += concurrency) {
    const batch = [];
    const batchSize = Math.min(concurrency, requests - i);
    
    for (let j = 0; j < batchSize; j++) {
      batch.push(makeRequest(url, params));
    }
    
    const batchResults = await Promise.all(batch);
    results.push(...batchResults);
    
    // Small delay between batches to avoid overwhelming the server
    if (i + concurrency < requests) {
      await sleep(10);
    }
  }
  
  const endTime = performance.now();
  const totalTime = (endTime - startTime) / 1000; // Convert to seconds
  
  // Filter successful results
  const successfulResults = results.filter(r => r.success);
  
  if (successfulResults.length === 0) {
    throw new Error(`All requests failed for ${serviceName}`);
  }
  
  // Calculate statistics
  const times = successfulResults.map(r => r.time);
  const memories = successfulResults.map(r => {
    const memUsed = r.data?.memoryUsed || 0;
    return Math.abs(memUsed) / 1024 / 1024; // Convert to MB
  });
  
  times.sort((a, b) => a - b);
  
  const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
  const minTime = times[0];
  const maxTime = times[times.length - 1];
  const p95Index = Math.floor(times.length * 0.95);
  const p95 = times[p95Index];
  const avgMemory = memories.reduce((a, b) => a + b, 0) / memories.length;
  const requestsPerSecond = successfulResults.length / totalTime;
  
  return {
    language: serviceName === 'nodejs' ? 'NodeJS' : serviceName === 'dotnet' ? 'DotNet' : 'Golang',
    avgTime,
    minTime,
    maxTime,
    p95,
    avgMemoryMB: avgMemory,
    requestsPerSecond,
    totalTime,
    successRate: (successfulResults.length / results.length) * 100,
    totalRequests: results.length,
    successfulRequests: successfulResults.length
  };
}

export async function runBenchmark(config, onProgress) {
  const { taskType, requests, concurrency, params } = config;
  
  // Get the appropriate parameter for the task
  let taskParams = {};
  if (taskType === 'fibonacci') {
    taskParams = { n: params.n };
  } else if (taskType === 'sort') {
    taskParams = { size: params.size };
  } else if (taskType === 'prime') {
    taskParams = { max: params.max };
  } else if (taskType === 'hash') {
    taskParams = { iterations: params.iterations };
  }
  
  const totalRequests = requests * 3; // 3 services
  let completedRequests = 0;
  
  const updateProgress = (increment) => {
    completedRequests += increment;
    onProgress(completedRequests, totalRequests);
  };
  
  // Check if services are healthy
  const healthChecks = await Promise.all([
    axios.get(`${SERVICES.nodejs}/health`).catch(() => null),
    axios.get(`${SERVICES.dotnet}/health`).catch(() => null),
    axios.get(`${SERVICES.golang}/health`).catch(() => null)
  ]);
  
  const unhealthyServices = [];
  if (!healthChecks[0]) unhealthyServices.push('Node.js (port 3001)');
  if (!healthChecks[1]) unhealthyServices.push('.NET Core (port 3002)');
  if (!healthChecks[2]) unhealthyServices.push('Golang (port 3003)');
  
  if (unhealthyServices.length > 0) {
    throw new Error(`Services not running: ${unhealthyServices.join(', ')}. Please start them first.`);
  }
  
  // Run benchmarks for each service
  const results = [];
  
  // Node.js
  const nodejsResult = await benchmarkService(
    'nodejs',
    SERVICES.nodejs,
    taskType,
    taskParams,
    requests,
    concurrency
  );
  updateProgress(requests);
  results.push(nodejsResult);
  
  await sleep(500); // Small delay between services
  
  // .NET Core
  const dotnetResult = await benchmarkService(
    'dotnet',
    SERVICES.dotnet,
    taskType,
    taskParams,
    requests,
    concurrency
  );
  updateProgress(requests);
  results.push(dotnetResult);
  
  await sleep(500);
  
  // Golang
  const golangResult = await benchmarkService(
    'golang',
    SERVICES.golang,
    taskType,
    taskParams,
    requests,
    concurrency
  );
  updateProgress(requests);
  results.push(golangResult);
  
  return results;
}

