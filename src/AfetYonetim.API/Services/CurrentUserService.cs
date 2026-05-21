using System.Security.Claims;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.API.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public Guid UserId
    {
        get
        {
            var userIdClaim = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return userIdClaim != null ? Guid.Parse(userIdClaim) : Guid.Empty;
        }
    }

    public string Phone =>
        _httpContextAccessor.HttpContext?.User?.FindFirst("phone")?.Value ?? string.Empty;

    public string Role =>
        _httpContextAccessor.HttpContext?.User?.FindFirst("role")?.Value ?? string.Empty;

    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
}
