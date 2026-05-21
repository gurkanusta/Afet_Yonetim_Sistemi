using System.Collections.Concurrent;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.Cache;

public class InMemoryCacheService : IRedisCacheService
{
    private readonly ConcurrentDictionary<string, (string value, DateTime? expires)> _store = new();

    public Task SetAsync(string key, string value, TimeSpan? expiry = null)
    {
        var expires = expiry.HasValue ? DateTime.UtcNow.Add(expiry.Value) : (DateTime?)null;
        _store[key] = (value, expires);
        return Task.CompletedTask;
    }

    public Task<string?> GetAsync(string key)
    {
        if (_store.TryGetValue(key, out var entry))
        {
            if (entry.expires.HasValue && entry.expires.Value < DateTime.UtcNow)
            {
                _store.TryRemove(key, out _);
                return Task.FromResult<string?>(null);
            }
            return Task.FromResult<string?>(entry.value);
        }
        return Task.FromResult<string?>(null);
    }

    public Task<bool> ExistsAsync(string key)
    {
        if (_store.TryGetValue(key, out var entry))
        {
            if (entry.expires.HasValue && entry.expires.Value < DateTime.UtcNow)
            {
                _store.TryRemove(key, out _);
                return Task.FromResult(false);
            }
            return Task.FromResult(true);
        }
        return Task.FromResult(false);
    }

    public Task RemoveAsync(string key)
    {
        _store.TryRemove(key, out _);
        return Task.CompletedTask;
    }

    public Task SetHashAsync(string hashKey, string field, string value)
    {
        return SetAsync($"{hashKey}:{field}", value);
    }

    public Task<string?> GetHashAsync(string hashKey, string field)
    {
        return GetAsync($"{hashKey}:{field}");
    }

    public Task<long> IncrementAsync(string key)
    {
        var entry = _store.AddOrUpdate(key,
            _ => ("1", (DateTime?)null),
            (_, existing) => ((long.Parse(existing.value) + 1).ToString(), existing.expires));
        return Task.FromResult(long.Parse(entry.value));
    }

    public Task<long> IncrementAsync(string key, TimeSpan expiry)
    {
        var expires = DateTime.UtcNow.Add(expiry);
        var entry = _store.AddOrUpdate(key,
            _ => ("1", expires),
            (_, existing) => ((long.Parse(existing.value) + 1).ToString(), expires));
        return Task.FromResult(long.Parse(entry.value));
    }
}
