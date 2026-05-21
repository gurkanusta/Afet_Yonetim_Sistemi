using AfetYonetim.Domain.Entities;

namespace AfetYonetim.Application.Common.Interfaces;

public interface ICurrentUserService
{
    Guid UserId { get; }
    string Phone { get; }
    string Role { get; }
    string? IpAddress { get; set; }
    string? UserAgent { get; set; }
}

public interface IUserActivityLogger
{
    Task LogAsync(Guid userId, string action, Guid? reportId, string? ipAddress, string? userAgent, double? lat, double? lng, string status, CancellationToken ct);
}
