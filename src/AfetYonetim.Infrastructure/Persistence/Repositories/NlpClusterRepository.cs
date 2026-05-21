using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class NlpClusterRepository : GenericRepository<NlpCluster>, INlpClusterRepository
{
    private readonly IGpsService _gpsService;

    public NlpClusterRepository(AppDbContext context, IGpsService gpsService) : base(context)
    {
        _gpsService = gpsService;
    }

    public async Task<IReadOnlyList<NlpCluster>> GetActiveClustersAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking()
            .Where(c => !c.IsDeleted && c.IsActive)
            .ToListAsync(cancellationToken);

    public async Task<NlpCluster?> FindSimilarClusterAsync(string category, string urgency, double latitude, double longitude, double threshold, CancellationToken cancellationToken = default)
    {
        var activeClusters = await GetActiveClustersAsync(cancellationToken);
        return activeClusters
            .Where(c => c.ClusterCategory == category && c.ClusterUrgency == urgency)
            .FirstOrDefault(c =>
            {
                var distKm = _gpsService.CalculateDistance(latitude, longitude, c.Latitude, c.Longitude);
                return distKm <= c.Radius / 1000.0;
            });
    }
}
