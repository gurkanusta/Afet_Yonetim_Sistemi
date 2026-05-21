namespace AfetYonetim.Application.Common.Interfaces;

public interface IRedisCacheService
{
    Task SetAsync(string key, string value, TimeSpan? expiry = null);
    Task<string?> GetAsync(string key);
    Task<bool> ExistsAsync(string key);
    Task RemoveAsync(string key);
    Task SetHashAsync(string hashKey, string field, string value);
    Task<string?> GetHashAsync(string hashKey, string field);
    Task<long> IncrementAsync(string key);
    Task<long> IncrementAsync(string key, TimeSpan expiry);
}
