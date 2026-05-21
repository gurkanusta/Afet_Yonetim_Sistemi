using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class BlacklistRepository : GenericRepository<Blacklist>, IBlacklistRepository
{
    public BlacklistRepository(AppDbContext context) : base(context) { }

    public async Task<bool> IsBlacklistedAsync(Guid userId, string? ipAddress, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        return await DbSet.AnyAsync(b =>
            !b.IsDeleted && b.ExpiresAt > now &&
            ((b.UserId == userId) || (ipAddress != null && b.IpAddress == ipAddress)), cancellationToken);
    }
}
