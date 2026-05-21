using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Reports.Commands.VerifyReport;

public record VerifyReportCommand(Guid ReportId, string? Notes) : IRequest<VerifyReportResult>;

public record VerifyReportResult(Guid Id, string Status, int UserReputationScore);

public class VerifyReportCommandHandler : IRequestHandler<VerifyReportCommand, VerifyReportResult>
{
    private readonly IReportRepository _reportRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly IReportHubService _hubService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public VerifyReportCommandHandler(
        IReportRepository reportRepository,
        IUserRepository userRepository,
        IUserActivityLogger activityLogger,
        IReportHubService hubService,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork,
        IMediator mediator)
    {
        _reportRepository = reportRepository;
        _userRepository = userRepository;
        _activityLogger = activityLogger;
        _hubService = hubService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<VerifyReportResult> Handle(VerifyReportCommand request, CancellationToken cancellationToken)
    {
        var report = await _reportRepository.GetByIdAsync(request.ReportId, cancellationToken)
            ?? throw new KeyNotFoundException("Rapor bulunamadı.");

        if (report.Status != "Open")
            throw new InvalidOperationException("Sadece açık raporlar doğrulanabilir.");

        report.Status = "Verified";
        report.VerifiedBy = _currentUser.UserId;
        report.VerifiedAt = DateTime.UtcNow;
        report.ReputationImpact = 5;

        await _reportRepository.UpdateAsync(report, cancellationToken);

        var reportOwner = await _userRepository.GetByIdAsync(report.UserId, cancellationToken);
        if (reportOwner != null)
        {
            reportOwner.ReputationScore = Math.Min(100, reportOwner.ReputationScore + 5);
            reportOwner.VerifiedReportCount++;
            await _userRepository.UpdateAsync(reportOwner, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "VerifyReport", report.Id, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        await _hubService.SendReportVerifiedAsync(report.Id, report.Latitude, report.Longitude);

        await _mediator.Publish(new ReportVerifiedEvent(report.Id, _currentUser.UserId, report.Latitude, report.Longitude), cancellationToken);

        return new VerifyReportResult(report.Id, report.Status, reportOwner?.ReputationScore ?? 0);
    }
}
