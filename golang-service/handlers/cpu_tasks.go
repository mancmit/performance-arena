package handlers

import (
	"crypto/sha256"
	"encoding/hex"
	"math/rand"
	"sort"
	"strconv"
)

// Fibonacci calculates fibonacci number recursively
func Fibonacci(n int) int64 {
	if n <= 1 {
		return int64(n)
	}
	return Fibonacci(n-1) + Fibonacci(n-2)
}

// SortArray generates and sorts a large array
func SortArray(size int) int {
	arr := make([]int, size)
	for i := 0; i < size; i++ {
		arr[i] = rand.Intn(size)
	}

	sort.Ints(arr)
	return len(arr)
}

// FindPrimes finds prime numbers using Sieve of Eratosthenes
func FindPrimes(max int) int {
	if max < 2 {
		return 0
	}

	sieve := make([]bool, max+1)
	for i := range sieve {
		sieve[i] = true
	}
	sieve[0], sieve[1] = false, false

	for i := 2; i*i <= max; i++ {
		if sieve[i] {
			for j := i * i; j <= max; j += i {
				sieve[j] = false
			}
		}
	}

	count := 0
	for i := 2; i <= max; i++ {
		if sieve[i] {
			count++
		}
	}

	return count
}

// HashOperations performs multiple hash operations
func HashOperations(iterations int) int {
	data := "benchmark-test-data"
	hashes := 0

	for i := 0; i < iterations; i++ {
		h := sha256.New()
		h.Write([]byte(data + strconv.Itoa(i)))
		hash := h.Sum(nil)
		data = hex.EncodeToString(hash)
		hashes++
	}

	return hashes
}

