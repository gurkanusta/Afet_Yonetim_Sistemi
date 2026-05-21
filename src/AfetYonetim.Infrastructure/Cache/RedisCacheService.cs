using StackExchange.Redis;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.Cache;

public class RedisCacheService : IRedisCacheService, IDisposable
{
    private readonly IConnectionMultiplexer _redis;
    private readonly IDatabase _db;

    public RedisCacheService(string connectionString)
    {
        _redis = ConnectionMultiplexer.Connect(connectionString);
        _db = _redis.GetDatabase();
    }

    public async Task SetAsync(string key, string value, TimeSpan? expiry = null)
    {
        await _db.StringSetAsync(key, value, expiry);
    }

    public async Task<string?> GetAsync(string key)
    {
        var value = await _db.StringGetAsync(key);
        return value.HasValue ? value.ToString() : null;
    }

    public async Task<bool> ExistsAsync(string key)
    {
        return await _db.KeyExistsAsync(key);
    }

    public async Task RemoveAsync(string key)
    {
        await _db.KeyDeleteAsync(key);
    }

    public async Task SetHashAsync(string hashKey, string field, string value)
    {
        await _db.HashSetAsync(hashKey, field, value);
    }

    public async Task<string?> GetHashAsync(string hashKey, string field)
    {
        var value = await _db.HashGetAsync(hashKey, field);
        return value.HasValue ? value.ToString() : null;
    }

    public async Task<long> IncrementAsync(string key)
    {
        return await _db.StringIncrementAsync(key);
    }

    public async Task<long> IncrementAsync(string key, TimeSpan expiry)
    {
        var value = await _db.StringIncrementAsync(key);
        await _db.KeyExpireAsync(key, expiry);
        return value;
    }

    public void Dispose()
    {
        _redis?.Dispose();
    }
}
