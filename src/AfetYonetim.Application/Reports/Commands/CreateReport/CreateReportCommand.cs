using MediatR;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Reports.Commands.CreateReport;

public record CreateReportCommand(string Category, string UrgencyLevel, string Description, double Latitude, double Longitude, double? GpsAccuracy) : IRequest<CreateReportResult>;

public record CreateReportResult(Guid Id, string Status, Guid? ClusterId);

public class CreateReportCommandHandler : IRequestHandler<CreateReportCommand, CreateReportResult>
{
    private readonly IReportRepository _reportRepository;
    private readonly INlpClusterRepository _nlpClusterRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly INlpEngine _nlpEngine;
    private readonly IReportHubService _hubService;
    private readonly IGpsService _gpsService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public CreateReportCommandHandler(
        IReportRepository reportRepository,
        INlpClusterRepository nlpClusterRepository,
        IUserRepository userRepository,
        IUserActivityLogger activityLogger,
        INlpEngine nlpEngine,
        IReportHubService hubService,
        IGpsService gpsService,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork,
        IMediator mediator)
    {
        _reportRepository = reportRepository;
        _nlpClusterRepository = nlpClusterRepository;
        _userRepository = userRepository;
        _activityLogger = activityLogger;
        _nlpEngine = nlpEngine;
        _hubService = hubService;
        _gpsService = gpsService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<CreateReportResult> Handle(CreateReportCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(_currentUser.UserId, cancellationToken)
            ?? throw new UnauthorizedAccessException("Kullanıcı bulunamadı.");

        if (user.IsBlacklisted)
            throw new UnauthorizedAccessException("Hesabınız engellenmiş durumda. Rapor oluşturamazsınız.");

        var verificationSource = "Primary";
        var recentReports = await _reportRepository.ListAsync(r => r.UserId == user.Id && r.CreatedAt > DateTime.UtcNow.AddHours(-24), cancellationToken);
        if (recentReports.Any(r => _gpsService.CalculateDistance(request.Latitude, request.Longitude, r.Latitude, r.Longitude) > 2.0))
        {
            verificationSource = "Secondary";
        }

        var oneMinuteAgo = DateTime.UtcNow.AddMinutes(-1);
        var recentCount = recentReports.Count(r => r.CreatedAt > oneMinuteAgo);
        if (recentCount >= 5)
            throw new InvalidOperationException("Çok hızlı rapor gönderiyorsunuz. Lütfen biraz bekleyin.");

        var report = new Report
        {
            UserId = user.Id,
            Category = request.Category,
            UrgencyLevel = request.UrgencyLevel,
            Description = request.Description,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            GpsAccuracy = request.GpsAccuracy,
            Status = "Open",
            VerificationSource = verificationSource
        };

        await _reportRepository.AddAsync(report, cancellationToken);

        // NLP Clustering
        NlpCluster? cluster = null;
        var activeClusters = await _nlpClusterRepository.GetActiveClustersAsync(cancellationToken);

        foreach (var c in activeClusters)
        {
            if (c.ClusterCategory != request.Category) continue;
            var sim = _nlpEngine.CalculateSimilarity(request.Description, c.ClusterName ?? "");
            if (sim >= 0.85)
            {
                cluster = c;
                break;
            }
        }

        if (cluster == null)
        {
            cluster = new NlpCluster
            {
                ClusterName = $"{request.Category} - {request.UrgencyLevel}",
                ClusterCategory = request.Category,
                ClusterUrgency = request.UrgencyLevel,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                Radius = 500,
                ReportCount = 1,
                LastUpdatedAt = DateTime.UtcNow
            };
            await _nlpClusterRepository.AddAsync(cluster, cancellationToken);
        }
        else
        {
            cluster.ReportCount++;
            cluster.Latitude = ((cluster.Latitude * (cluster.ReportCount - 1)) + request.Latitude) / cluster.ReportCount;
            cluster.Longitude = ((cluster.Longitude * (cluster.ReportCount - 1)) + request.Longitude) / cluster.ReportCount;
            cluster.LastUpdatedAt = DateTime.UtcNow;
            await _nlpClusterRepository.UpdateAsync(cluster, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        report.NlpClusterId = cluster.Id;
        await _reportRepository.UpdateAsync(report, cancellationToken);

        user.TotalReportCount++;
        await _userRepository.UpdateAsync(user, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(user.Id, "CreateReport", report.Id, _currentUser.IpAddress, _currentUser.UserAgent, request.Latitude, request.Longitude, "Success", cancellationToken);

        await _hubService.SendReportCreatedAsync(report.Id, report.Latitude, report.Longitude, report.Category, report.UrgencyLevel);

        await _mediator.Publish(new ReportCreatedEvent(report.Id, user.Id, report.Latitude, report.Longitude, report.Category, report.UrgencyLevel), cancellationToken);

        return new CreateReportResult(report.Id, report.Status, cluster.Id);
    }
}
