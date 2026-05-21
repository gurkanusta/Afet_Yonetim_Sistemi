using MediatR;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Reports.Queries.GetActiveMapData;

public record GetActiveMapDataQuery : IRequest<ActiveMapDataDto>;

public class GetActiveMapDataQueryHandler : IRequestHandler<GetActiveMapDataQuery, ActiveMapDataDto>
{
    private readonly IReportRepository _reportRepository;
    private readonly INlpClusterRepository _nlpClusterRepository;

    public GetActiveMapDataQueryHandler(IReportRepository reportRepository, INlpClusterRepository nlpClusterRepository)
    {
        _reportRepository = reportRepository;
        _nlpClusterRepository = nlpClusterRepository;
    }

    public async Task<ActiveMapDataDto> Handle(GetActiveMapDataQuery request, CancellationToken cancellationToken)
    {
        var activeReports = await _reportRepository.GetActiveReportsAsync(cancellationToken);

        var pins = activeReports.Select(r =>
        {
            var color = r.UrgencyLevel switch
            {
                "High" => "red",
                "Medium" => "orange",
                _ => "yellow"
            };

            return new MapPinDto(r.Id, r.Latitude, r.Longitude, color, r.Category, r.UrgencyLevel, r.VerificationSource, r.User?.ReputationScore ?? 50, r.NlpClusterId);
        }).ToList();

        var activeClusters = await _nlpClusterRepository.GetActiveClustersAsync(cancellationToken);

        var clusters = activeClusters.Select(c => new MapClusterDto(c.Id, c.ClusterName ?? "", c.Latitude, c.Longitude, c.Radius, c.ReportCount, c.ClusterUrgency)).ToList();

        return new ActiveMapDataDto(pins, clusters);
    }
}
