using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Reports.Commands.MarkFake;

public record MarkFakeReportCommand(Guid ReportId, string Reason) : IRequest<MarkFakeReportResult>;

public record MarkFakeReportResult(Guid Id, string Status, int UserReputationScore, bool UserBlacklisted);

public class MarkFakeReportCommandHandler : IRequestHandler<MarkFakeReportCommand, MarkFakeReportResult>
{
    private readonly IReportRepository _reportRepository;
    private readonly IUserRepository _userRepository;
    private readonly IBlacklistRepository _blacklistRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly IReportHubService _hubService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public MarkFakeReportCommandHandler(
        IReportRepository reportRepository,
        IUserRepository userRepository,
        IBlacklistRepository blacklistRepository,
        IUserActivityLogger activityLogger,
        IReportHubService hubService,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork,
        IMediator mediator)
    {
        _reportRepository = reportRepository;
        _userRepository = userRepository;
        _blacklistRepository = blacklistRepository;
        _activityLogger = activityLogger;
        _hubService = hubService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<MarkFakeReportResult> Handle(MarkFakeReportCommand request, CancellationToken cancellationToken)
    {
        var report = await _reportRepository.GetByIdAsync(request.ReportId, cancellationToken)
            ?? throw new KeyNotFoundException("Rapor bulunamadı.");

        report.Status = "Fake";
        report.ReputationImpact = -10;
        await _reportRepository.UpdateAsync(report, cancellationToken);

        var reportOwner = await _userRepository.GetByIdAsync(report.UserId, cancellationToken);
        var blacklisted = false;

        if (reportOwner != null)
        {
            reportOwner.ReputationScore = Math.Max(0, reportOwner.ReputationScore - 10);
            reportOwner.FakeReportCount++;

            if (reportOwner.ReputationScore < 30)
            {
                reportOwner.IsBlacklisted = true;
                blacklisted = true;
            }

            await _userRepository.UpdateAsync(reportOwner, cancellationToken);
        }

        var blacklistEntry = new Blacklist
        {
            IpAddress = _currentUser.IpAddress,
            UserId = report.UserId,
            Reason = request.Reason,
            ExpiresAt = DateTime.UtcNow.AddHours(24)
        };
        await _blacklistRepository.AddAsync(blacklistEntry, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "MarkFake", report.Id, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        await _hubService.SendReportMarkedFakeAsync(report.Id);

        await _mediator.Publish(new ReportMarkedFakeEvent(report.Id, report.UserId), cancellationToken);

        return new MarkFakeReportResult(report.Id, report.Status, reportOwner?.ReputationScore ?? 0, blacklisted);
    }
}
