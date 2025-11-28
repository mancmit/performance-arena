import crypto from 'crypto';

// Fibonacci calculation (recursive for CPU intensity)
export function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Generate and sort a large array
export function sortArray(size) {
  // Generate random array
  const arr = new Array(size);
  for (let i = 0; i < size; i++) {
    arr[i] = Math.floor(Math.random() * size);
  }
  
  // Use native sort with comparison function
  return arr.sort((a, b) => a - b);
}

// Find prime numbers using Sieve of Eratosthenes
export function findPrimes(max) {
  if (max < 2) return [];
  
  const sieve = new Array(max + 1).fill(true);
  sieve[0] = sieve[1] = false;
  
  for (let i = 2; i * i <= max; i++) {
    if (sieve[i]) {
      for (let j = i * i; j <= max; j += i) {
        sieve[j] = false;
      }
    }
  }
  
  const primes = [];
  for (let i = 2; i <= max; i++) {
    if (sieve[i]) primes.push(i);
  }
  
  return primes;
}

// Hash operations using crypto
export function hashOperations(iterations) {
  let data = 'benchmark-test-data';
  let hashes = 0;
  
  for (let i = 0; i < iterations; i++) {
    const hash = crypto.createHash('sha256');
    hash.update(data + i);
    data = hash.digest('hex');
    hashes++;
  }
  
  return hashes;
}

