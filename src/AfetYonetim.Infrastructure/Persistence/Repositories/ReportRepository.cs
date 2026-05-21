using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class ReportRepository : GenericRepository<Report>, IReportRepository
{
    public ReportRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Report>> GetActiveReportsAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking()
            .Where(r => !r.IsDeleted && (r.Status == "Open" || r.Status == "Verified"))
            .Include(r => r.User)
            .Include(r => r.NlpCluster)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Report>> GetReportsInRadiusAsync(double latitude, double longitude, double radiusKm, CancellationToken cancellationToken = default)
    {
        var earthRadiusKm = 6371.0;
        var latR = latitude * Math.PI / 180.0;
        var lngR = longitude * Math.PI / 180.0;

        return await DbSet.AsNoTracking()
            .Where(r => !r.IsDeleted && r.Status == "Open")
            .Where(r => earthRadiusKm * Math.Acos(
                Math.Sin(latR) * Math.Sin(r.Latitude * Math.PI / 180.0) +
                Math.Cos(latR) * Math.Cos(r.Latitude * Math.PI / 180.0) *
                Math.Cos((r.Longitude * Math.PI / 180.0) - lngR)
            ) <= radiusKm)
            .Include(r => r.User)
            .ToListAsync(cancellationToken);
    }
}
