package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"runtime"
	"strconv"
	"time"

	"golang-benchmark-service/handlers"

	"github.com/rs/cors"
)

func main() {
	mux := http.NewServeMux()

	// Health check endpoint
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"status":    "ok",
			"service":   "golang",
			"timestamp": time.Now().UnixMilli(),
		})
	})

	// Metrics endpoint
	mux.HandleFunc("/metrics", func(w http.ResponseWriter, r *http.Request) {
		var m runtime.MemStats
		runtime.ReadMemStats(&m)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"memory": map[string]interface{}{
				"alloc":      m.Alloc,
				"totalAlloc": m.TotalAlloc,
				"sys":        m.Sys,
				"heapAlloc":  m.HeapAlloc,
				"allocMB":    fmt.Sprintf("%.2f", float64(m.Alloc)/1024/1024),
				"sysMB":      fmt.Sprintf("%.2f", float64(m.Sys)/1024/1024),
			},
			"goroutines": runtime.NumGoroutine(),
			"timestamp":  time.Now().UnixMilli(),
		})
	})

	// CPU-intensive task endpoints
	mux.HandleFunc("/api/fibonacci", func(w http.ResponseWriter, r *http.Request) {
		n := 40
		if nStr := r.URL.Query().Get("n"); nStr != "" {
			if parsed, err := strconv.Atoi(nStr); err == nil {
				n = parsed
			}
		}

		var m1, m2 runtime.MemStats
		runtime.ReadMemStats(&m1)
		start := time.Now()

		result := handlers.Fibonacci(n)

		elapsed := time.Since(start).Milliseconds()
		runtime.ReadMemStats(&m2)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"result":        result,
			"executionTime": elapsed,
			"memoryUsed":    int64(m2.Alloc) - int64(m1.Alloc),
			"input":         map[string]int{"n": n},
		})
	})

	mux.HandleFunc("/api/sort", func(w http.ResponseWriter, r *http.Request) {
		size := 100000
		if sizeStr := r.URL.Query().Get("size"); sizeStr != "" {
			if parsed, err := strconv.Atoi(sizeStr); err == nil {
				size = parsed
			}
		}

		var m1, m2 runtime.MemStats
		runtime.ReadMemStats(&m1)
		start := time.Now()

		sorted := handlers.SortArray(size)

		elapsed := time.Since(start).Milliseconds()
		runtime.ReadMemStats(&m2)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"sorted":        sorted,
			"executionTime": elapsed,
			"memoryUsed":    int64(m2.Alloc) - int64(m1.Alloc),
			"input":         map[string]int{"size": size},
		})
	})

	mux.HandleFunc("/api/prime", func(w http.ResponseWriter, r *http.Request) {
		max := 100000
		if maxStr := r.URL.Query().Get("max"); maxStr != "" {
			if parsed, err := strconv.Atoi(maxStr); err == nil {
				max = parsed
			}
		}

		var m1, m2 runtime.MemStats
		runtime.ReadMemStats(&m1)
		start := time.Now()

		count := handlers.FindPrimes(max)

		elapsed := time.Since(start).Milliseconds()
		runtime.ReadMemStats(&m2)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"count":         count,
			"executionTime": elapsed,
			"memoryUsed":    int64(m2.Alloc) - int64(m1.Alloc),
			"input":         map[string]int{"max": max},
		})
	})

	mux.HandleFunc("/api/hash", func(w http.ResponseWriter, r *http.Request) {
		iterations := 50000
		if iterStr := r.URL.Query().Get("iterations"); iterStr != "" {
			if parsed, err := strconv.Atoi(iterStr); err == nil {
				iterations = parsed
			}
		}

		var m1, m2 runtime.MemStats
		runtime.ReadMemStats(&m1)
		start := time.Now()

		hashes := handlers.HashOperations(iterations)

		elapsed := time.Since(start).Milliseconds()
		runtime.ReadMemStats(&m2)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"hashes":        hashes,
			"executionTime": elapsed,
			"memoryUsed":    int64(m2.Alloc) - int64(m1.Alloc),
			"input":         map[string]int{"iterations": iterations},
		})
	})

	// Setup CORS
	handler := cors.New(cors.Options{
		AllowedOrigins: []string{"*"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	}).Handler(mux)

	port := ":3003"
	log.Printf("Golang benchmark service running on port %s", port)
	log.Printf("Health: http://localhost%s/health", port)
	log.Printf("Metrics: http://localhost%s/metrics", port)

	if err := http.ListenAndServe(port, handler); err != nil {
		log.Fatal(err)
	}
}

