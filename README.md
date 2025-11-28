# ⚡ Performance Arena

**Where Programming Languages Battle for Performance Supremacy** 🏟️

A comprehensive benchmarking platform comparing CPU-intensive task performance across **Node.js**, **.NET Core**, and **Golang** with a beautiful Vue.js dashboard for running tests and visualizing results in real-time.

![Performance Arena Dashboard](image.png)

## Features

- **Multiple CPU-Intensive Tasks**
  - Fibonacci calculation (recursive)
  - Large array sorting
  - Prime number finding (Sieve of Eratosthenes)
  - Hash operations (SHA-256)

- **Configurable Testing**
  - Adjustable number of requests
  - Configurable concurrent connections
  - Customizable task parameters

- **Real-time Monitoring**
  - Live progress tracking
  - Memory usage monitoring
  - CPU metrics collection

- **Rich Visualization**
  - Execution time comparison charts
  - Throughput (requests/sec) graphs
  - Memory usage visualization
  - P95 latency comparison
  - Detailed metrics table

- **Export Results**
  - JSON export functionality
  - Complete test configuration and results

## Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** v20.x or later (LTS recommended)
- **.NET SDK** 8.0 or later
- **Go** 1.21.x or later
- **npm** or **yarn** package manager

### Checking Versions

```bash
# Check Node.js version
node --version

# Check .NET version
dotnet --version

# Check Go version
go version
```

## Project Structure

```
performance-arena/
├── nodejs-service/          # Node.js Express service
│   ├── package.json
│   ├── server.js
│   └── tasks/
│       └── cpu-tasks.js
├── dotnet-service/          # .NET Core Web API service
│   ├── Program.cs
│   └── dotnet-service.csproj
├── golang-service/          # Golang HTTP service
│   ├── go.mod
│   ├── main.go
│   └── handlers/
│       └── cpu_tasks.go
├── vue-ui/                  # Vue.js dashboard
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.vue
│       ├── main.js
│       ├── style.css
│       └── services/
│           └── benchmark.js
└── README.md
```

## Installation & Setup

### Quick Setup (Recommended)

For a fast start, use the automated installation script:

```bash
# Make scripts executable
chmod +x install-all.sh check-dependencies.sh start-all.sh

# Check dependencies
./check-dependencies.sh

# Install all dependencies
./install-all.sh
```

### Manual Setup

If you prefer to install dependencies manually:

#### 1. Node.js Service

```bash
cd nodejs-service
npm install
```

#### 2. .NET Core Service

```bash
cd dotnet-service
dotnet restore
```

#### 3. Golang Service

```bash
cd golang-service
go mod download
```

#### 4. Vue.js UI

```bash
cd vue-ui
npm install
```

## Running the Services

### Quick Start (macOS)

Use the automated startup script:

```bash
./start-all.sh
```

This will open 4 terminal tabs with all services running.

### Manual Start (All Platforms)

You need to run all three backend services and the Vue UI. Open **4 separate terminal windows**:

### Terminal 1: Node.js Service (Port 3001)

```bash
cd nodejs-service
npm start
```

Expected output:
```
Node.js benchmark service running on port 3001
Health: http://localhost:3001/health
Metrics: http://localhost:3001/metrics
```

### Terminal 2: .NET Core Service (Port 3002)

```bash
cd dotnet-service
dotnet run
```

Expected output:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:3002
```

### Terminal 3: Golang Service (Port 3003)

```bash
cd golang-service
go run main.go
```

Expected output:
```
Golang benchmark service running on port :3003
Health: http://localhost:3003/health
Metrics: http://localhost:3003/metrics
```

### Terminal 4: Vue.js UI (Port 8080)

```bash
cd vue-ui
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:8080/
```

## Using the Dashboard

1. **Open your browser** and navigate to `http://localhost:8080`

2. **Configure your test:**
   - Select a task type (Fibonacci, Sort, Prime, Hash)
   - Set the number of requests (1-1000)
   - Set concurrent connections (1-50)
   - Adjust task-specific parameters if needed

3. **Run the benchmark:**
   - Click "Start Benchmark" button
   - Watch the real-time progress
   - Wait for all services to complete

4. **View results:**
   - Charts comparing execution time, throughput, memory, and latency
   - Detailed metrics table with statistics
   - Export results as JSON for further analysis

## Available Endpoints

### Node.js Service (Port 3001)

- `GET /health` - Health check
- `GET /metrics` - Memory and CPU metrics
- `GET /api/fibonacci?n=40` - Fibonacci calculation
- `GET /api/sort?size=100000` - Array sorting
- `GET /api/prime?max=100000` - Prime numbers
- `GET /api/hash?iterations=50000` - Hash operations

### .NET Core Service (Port 3002)

- `GET /health` - Health check
- `GET /metrics` - Memory and CPU metrics
- `GET /api/fibonacci?n=40` - Fibonacci calculation
- `GET /api/sort?size=100000` - Array sorting
- `GET /api/prime?max=100000` - Prime numbers
- `GET /api/hash?iterations=50000` - Hash operations

### Golang Service (Port 3003)

- `GET /health` - Health check
- `GET /metrics` - Memory and CPU metrics
- `GET /api/fibonacci?n=40` - Fibonacci calculation
- `GET /api/sort?size=100000` - Array sorting
- `GET /api/prime?max=100000` - Prime numbers
- `GET /api/hash?iterations=50000` - Hash operations

## Benchmark Tasks Explained

### 1. Fibonacci (Recursive)
- **Purpose:** Tests function call overhead and stack performance
- **Parameter:** `n` (default: 40) - The nth Fibonacci number
- **Note:** Higher values exponentially increase execution time

### 2. Array Sorting
- **Purpose:** Tests array manipulation and sorting algorithms
- **Parameter:** `size` (default: 100,000) - Number of elements
- **Note:** Tests memory allocation and comparison operations

### 3. Prime Numbers (Sieve of Eratosthenes)
- **Purpose:** Tests array operations and mathematical computation
- **Parameter:** `max` (default: 100,000) - Find primes up to this number
- **Note:** Memory-intensive with many array operations

### 4. Hash Operations
- **Purpose:** Tests cryptographic operations and string manipulation
- **Parameter:** `iterations` (default: 50,000) - Number of hash calculations
- **Note:** Tests SHA-256 hashing performance

## Metrics Collected

For each benchmark run, the following metrics are collected:

- **Average Execution Time:** Mean time per request
- **Min/Max Time:** Fastest and slowest requests
- **P95 Latency:** 95th percentile response time
- **Requests per Second:** Throughput
- **Average Memory Usage:** Memory consumed per request
- **Total Time:** Complete benchmark duration
- **Success Rate:** Percentage of successful requests

## Troubleshooting

### Services Not Starting

**Problem:** Port already in use

```bash
# Check if ports are in use (macOS/Linux)
lsof -i :3001
lsof -i :3002
lsof -i :3003
lsof -i :8080

# Kill the process using the port
kill -9 <PID>
```

### CORS Errors

**Problem:** CORS policy blocking requests

**Solution:** All services have CORS enabled. Make sure:
- All services are running
- You're accessing the UI at `http://localhost:8080`
- Check browser console for specific errors

### Services Not Responding

**Problem:** Health check fails

**Solution:**
1. Verify the service is running in its terminal
2. Check the terminal output for errors
3. Test health endpoints directly:
   ```bash
   curl http://localhost:3001/health
   curl http://localhost:3002/health
   curl http://localhost:3003/health
   ```

### High Memory Usage

**Problem:** System running out of memory

**Solution:**
- Reduce the number of requests
- Reduce concurrent connections
- Lower task parameters (array size, iterations, etc.)

## Tech Stack

### Backend Services
- **Node.js:** Express.js with ES modules
- **.NET Core:** ASP.NET Core 8.0 with minimal APIs
- **Golang:** Native net/http with rs/cors middleware

### Frontend
- **Vue.js 3:** Composition API
- **Vite:** Build tool and dev server
- **Chart.js:** Data visualization
- **Axios:** HTTP client

## Development Scripts

### Node.js Service
```bash
npm start       # Start production server
npm run dev     # Start with hot reload (Node 20+)
```

### .NET Core Service
```bash
dotnet run      # Start service
dotnet build    # Build only
```

### Golang Service
```bash
go run main.go  # Run directly
go build        # Compile binary
```

### Vue UI
```bash
npm run dev     # Development server with HMR
npm run build   # Production build
npm run preview # Preview production build
```

## Best Practices

1. **Warm-up Runs:** Run a small test first to warm up JIT compilers
2. **Consistent Environment:** Close unnecessary applications during testing
3. **Multiple Runs:** Run tests multiple times and compare results
4. **Realistic Parameters:** Use task parameters that reflect real-world scenarios
5. **Monitor System:** Watch system resources during benchmarks

## Sample Results

Typical results for Fibonacci(40) with 100 requests, 10 concurrent:

| Language | Avg Time | Req/sec | Memory (MB) |
|----------|----------|---------|-------------|
| Node.js  | ~850ms   | ~11     | ~2.5        |
| .NET     | ~720ms   | ~13     | ~1.8        |
| Golang   | ~680ms   | ~14     | ~1.2        |

*Note: Results vary based on hardware, OS, and system load.*

---

**Ready to Enter the Arena? Start Benchmarking!**

