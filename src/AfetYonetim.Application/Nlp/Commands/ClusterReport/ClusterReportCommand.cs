using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Nlp.Commands.ClusterReport;

public record ClusterReportCommand(Guid ReportId) : IRequest<Guid?>;

public class ClusterReportCommandHandler : IRequestHandler<ClusterReportCommand, Guid?>
{
    private readonly IReportRepository _reportRepository;
    private readonly INlpClusterRepository _nlpClusterRepository;
    private readonly INlpEngine _nlpEngine;
    private readonly IUnitOfWork _unitOfWork;

    public ClusterReportCommandHandler(
        IReportRepository reportRepository,
        INlpClusterRepository nlpClusterRepository,
        INlpEngine nlpEngine,
        IUnitOfWork unitOfWork)
    {
        _reportRepository = reportRepository;
        _nlpClusterRepository = nlpClusterRepository;
        _nlpEngine = nlpEngine;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid?> Handle(ClusterReportCommand request, CancellationToken cancellationToken)
    {
        var report = await _reportRepository.GetByIdAsync(request.ReportId, cancellationToken);
        if (report == null) return null;

        var activeClusters = await _nlpClusterRepository.GetActiveClustersAsync(cancellationToken);

        NlpCluster? bestCluster = null;
        var bestSimilarity = 0.0;

        foreach (var cluster in activeClusters)
        {
            if (cluster.ClusterCategory != report.Category || cluster.Id == report.NlpClusterId) continue;
            var sim = _nlpEngine.CalculateSimilarity(report.Description, cluster.ClusterName ?? "");
            if (sim > bestSimilarity)
            {
                bestSimilarity = sim;
                bestCluster = cluster;
            }
        }

        if (bestCluster != null && bestSimilarity >= 0.85)
        {
            report.NlpClusterId = bestCluster.Id;
            bestCluster.ReportCount++;
            bestCluster.Latitude = ((bestCluster.Latitude * (bestCluster.ReportCount - 1)) + report.Latitude) / bestCluster.ReportCount;
            bestCluster.Longitude = ((bestCluster.Longitude * (bestCluster.ReportCount - 1)) + report.Longitude) / bestCluster.ReportCount;
            bestCluster.LastUpdatedAt = DateTime.UtcNow;

            await _reportRepository.UpdateAsync(report, cancellationToken);
            await _nlpClusterRepository.UpdateAsync(bestCluster, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        return report.NlpClusterId;
    }
}
