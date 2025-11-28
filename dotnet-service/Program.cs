using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddControllers();

var app = builder.Build();

app.UseCors();
app.MapControllers();

// Health check endpoint
app.MapGet("/health", () => 
{
    return Results.Ok(new 
    { 
        status = "ok", 
        service = "dotnet", 
        timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() 
    });
});

// Metrics endpoint
app.MapGet("/metrics", () =>
{
    var process = Process.GetCurrentProcess();
    var workingSet = process.WorkingSet64;
    var privateMemory = process.PrivateMemorySize64;
    var totalProcessorTime = process.TotalProcessorTime;
    
    return Results.Ok(new
    {
        memory = new
        {
            workingSet = workingSet,
            privateMemory = privateMemory,
            workingSetMB = (workingSet / 1024.0 / 1024.0).ToString("F2"),
            privateMemoryMB = (privateMemory / 1024.0 / 1024.0).ToString("F2")
        },
        cpu = new
        {
            totalProcessorTime = totalProcessorTime.TotalMilliseconds,
            userProcessorTime = process.UserProcessorTime.TotalMilliseconds
        },
        timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
    });
});

// Fibonacci endpoint
app.MapGet("/api/fibonacci", ([FromQuery] int n = 40) =>
{
    var sw = Stopwatch.StartNew();
    var startMemory = GC.GetTotalMemory(false);
    
    try
    {
        var result = CpuTasks.Fibonacci(n);
        sw.Stop();
        var endMemory = GC.GetTotalMemory(false);
        
        return Results.Ok(new
        {
            result = result,
            executionTime = sw.ElapsedMilliseconds,
            memoryUsed = endMemory - startMemory,
            input = new { n }
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

// Sort endpoint
app.MapGet("/api/sort", ([FromQuery] int size = 100000) =>
{
    var sw = Stopwatch.StartNew();
    var startMemory = GC.GetTotalMemory(false);
    
    try
    {
        var sorted = CpuTasks.SortArray(size);
        sw.Stop();
        var endMemory = GC.GetTotalMemory(false);
        
        return Results.Ok(new
        {
            sorted = sorted,
            executionTime = sw.ElapsedMilliseconds,
            memoryUsed = endMemory - startMemory,
            input = new { size }
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

// Prime numbers endpoint
app.MapGet("/api/prime", ([FromQuery] int max = 100000) =>
{
    var sw = Stopwatch.StartNew();
    var startMemory = GC.GetTotalMemory(false);
    
    try
    {
        var count = CpuTasks.FindPrimes(max);
        sw.Stop();
        var endMemory = GC.GetTotalMemory(false);
        
        return Results.Ok(new
        {
            count = count,
            executionTime = sw.ElapsedMilliseconds,
            memoryUsed = endMemory - startMemory,
            input = new { max }
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

// Hash operations endpoint
app.MapGet("/api/hash", ([FromQuery] int iterations = 50000) =>
{
    var sw = Stopwatch.StartNew();
    var startMemory = GC.GetTotalMemory(false);
    
    try
    {
        var hashes = CpuTasks.HashOperations(iterations);
        sw.Stop();
        var endMemory = GC.GetTotalMemory(false);
        
        return Results.Ok(new
        {
            hashes = hashes,
            executionTime = sw.ElapsedMilliseconds,
            memoryUsed = endMemory - startMemory,
            input = new { iterations }
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

app.Run("http://localhost:3002");

public static class CpuTasks
{
    public static long Fibonacci(int n)
    {
        if (n <= 1) return n;
        return Fibonacci(n - 1) + Fibonacci(n - 2);
    }
    
    public static int SortArray(int size)
    {
        var random = new Random();
        var arr = new int[size];
        
        for (int i = 0; i < size; i++)
        {
            arr[i] = random.Next(size);
        }
        
        Array.Sort(arr);
        return arr.Length;
    }
    
    public static int FindPrimes(int max)
    {
        if (max < 2) return 0;
        
        var sieve = new bool[max + 1];
        Array.Fill(sieve, true);
        sieve[0] = sieve[1] = false;
        
        for (int i = 2; i * i <= max; i++)
        {
            if (sieve[i])
            {
                for (int j = i * i; j <= max; j += i)
                {
                    sieve[j] = false;
                }
            }
        }
        
        int count = 0;
        for (int i = 2; i <= max; i++)
        {
            if (sieve[i]) count++;
        }
        
        return count;
    }
    
    public static int HashOperations(int iterations)
    {
        string data = "benchmark-test-data";
        int hashes = 0;
        
        using (var sha256 = SHA256.Create())
        {
            for (int i = 0; i < iterations; i++)
            {
                var bytes = Encoding.UTF8.GetBytes(data + i);
                var hash = sha256.ComputeHash(bytes);
                data = Convert.ToHexString(hash);
                hashes++;
            }
        }
        
        return hashes;
    }
}

