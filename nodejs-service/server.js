import express from 'express';
import cors from 'cors';
import { fibonacci, sortArray, findPrimes, hashOperations } from './tasks/cpu-tasks.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'nodejs', timestamp: Date.now() });
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  const memUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  
  res.json({
    memory: {
      heapUsed: memUsage.heapUsed,
      heapTotal: memUsage.heapTotal,
      external: memUsage.external,
      rss: memUsage.rss,
      heapUsedMB: (memUsage.heapUsed / 1024 / 1024).toFixed(2),
      heapTotalMB: (memUsage.heapTotal / 1024 / 1024).toFixed(2),
      rssMB: (memUsage.rss / 1024 / 1024).toFixed(2)
    },
    cpu: {
      user: cpuUsage.user,
      system: cpuUsage.system
    },
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// Fibonacci endpoint
app.get('/api/fibonacci', (req, res) => {
  const n = parseInt(req.query.n) || 40;
  const startTime = Date.now();
  const startMemory = process.memoryUsage().heapUsed;
  
  try {
    const result = fibonacci(n);
    const endTime = Date.now();
    const endMemory = process.memoryUsage().heapUsed;
    
    res.json({
      result,
      executionTime: endTime - startTime,
      memoryUsed: endMemory - startMemory,
      input: { n }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sort endpoint
app.get('/api/sort', (req, res) => {
  const size = parseInt(req.query.size) || 100000;
  const startTime = Date.now();
  const startMemory = process.memoryUsage().heapUsed;
  
  try {
    const result = sortArray(size);
    const endTime = Date.now();
    const endMemory = process.memoryUsage().heapUsed;
    
    res.json({
      sorted: result.length,
      executionTime: endTime - startTime,
      memoryUsed: endMemory - startMemory,
      input: { size }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Prime numbers endpoint
app.get('/api/prime', (req, res) => {
  const max = parseInt(req.query.max) || 100000;
  const startTime = Date.now();
  const startMemory = process.memoryUsage().heapUsed;
  
  try {
    const primes = findPrimes(max);
    const endTime = Date.now();
    const endMemory = process.memoryUsage().heapUsed;
    
    res.json({
      count: primes.length,
      executionTime: endTime - startTime,
      memoryUsed: endMemory - startMemory,
      input: { max }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Hash operations endpoint
app.get('/api/hash', (req, res) => {
  const iterations = parseInt(req.query.iterations) || 50000;
  const startTime = Date.now();
  const startMemory = process.memoryUsage().heapUsed;
  
  try {
    const result = hashOperations(iterations);
    const endTime = Date.now();
    const endMemory = process.memoryUsage().heapUsed;
    
    res.json({
      hashes: result,
      executionTime: endTime - startTime,
      memoryUsed: endMemory - startMemory,
      input: { iterations }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Node.js benchmark service running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`Metrics: http://localhost:${PORT}/metrics`);
});

