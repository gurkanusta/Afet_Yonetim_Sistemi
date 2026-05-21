using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class OfferRepository : GenericRepository<Offer>, IOfferRepository
{
    public OfferRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Offer>> GetActiveOffersAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking()
            .Where(o => !o.IsDeleted && o.Status == "Active")
            .Include(o => o.User)
            .ToListAsync(cancellationToken);
}
