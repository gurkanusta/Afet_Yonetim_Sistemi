using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.API.Services;

public class UserActivityLogger : IUserActivityLogger
{
    private readonly IUserActivityLogRepository _logRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UserActivityLogger(IUserActivityLogRepository logRepository, IUnitOfWork unitOfWork)
    {
        _logRepository = logRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task LogAsync(Guid userId, string action, Guid? reportId, string? ipAddress, string? userAgent, double? lat, double? lng, string status, CancellationToken ct)
    {
        var log = new UserActivityLog
        {
            UserId = userId,
            Action = action,
            ReportId = reportId,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            Latitude = lat,
            Longitude = lng,
            Status = status,
            Timestamp = DateTime.UtcNow
        };
        await _logRepository.AddAsync(log, ct);
        await _unitOfWork.SaveChangesAsync(ct);
    }
}
