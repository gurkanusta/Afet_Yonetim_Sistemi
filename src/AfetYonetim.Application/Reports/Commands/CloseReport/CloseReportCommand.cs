using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Reports.Commands.CloseReport;

public record CloseReportCommand(Guid ReportId, string ClosedReason, string? Notes) : IRequest<CloseReportResult>;

public record CloseReportResult(Guid Id, string Status, DateTime ClosedAt);

public class CloseReportCommandHandler : IRequestHandler<CloseReportCommand, CloseReportResult>
{
    private readonly IReportRepository _reportRepository;
    private readonly INlpClusterRepository _nlpClusterRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly IReportHubService _hubService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public CloseReportCommandHandler(
        IReportRepository reportRepository,
        INlpClusterRepository nlpClusterRepository,
        IUserActivityLogger activityLogger,
        IReportHubService hubService,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork,
        IMediator mediator)
    {
        _reportRepository = reportRepository;
        _nlpClusterRepository = nlpClusterRepository;
        _activityLogger = activityLogger;
        _hubService = hubService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<CloseReportResult> Handle(CloseReportCommand request, CancellationToken cancellationToken)
    {
        var report = await _reportRepository.GetByIdAsync(request.ReportId, cancellationToken)
            ?? throw new KeyNotFoundException("Rapor bulunamadı.");

        report.Status = "Closed";
        report.ClosedAt = DateTime.UtcNow;
        await _reportRepository.UpdateAsync(report, cancellationToken);

        if (report.NlpClusterId.HasValue)
        {
            var cluster = await _nlpClusterRepository.GetByIdAsync(report.NlpClusterId.Value, cancellationToken);
            if (cluster != null)
            {
                cluster.ReportCount = Math.Max(0, cluster.ReportCount - 1);
                cluster.LastUpdatedAt = DateTime.UtcNow;

                var allClusterReports = await _reportRepository.ListAsync(r => r.NlpClusterId == cluster.Id, cancellationToken);
                var activeInCluster = allClusterReports.Count(r => r.Status != "Closed");
                if (activeInCluster == 0)
                    cluster.IsActive = false;

                await _nlpClusterRepository.UpdateAsync(cluster, cancellationToken);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "CloseReport", report.Id, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        await _hubService.SendReportClosedAsync(report.Id, report.Latitude, report.Longitude);

        await _mediator.Publish(new ReportClosedEvent(report.Id, report.Latitude, report.Longitude), cancellationToken);

        return new CloseReportResult(report.Id, report.Status, report.ClosedAt ?? DateTime.UtcNow);
    }
}
