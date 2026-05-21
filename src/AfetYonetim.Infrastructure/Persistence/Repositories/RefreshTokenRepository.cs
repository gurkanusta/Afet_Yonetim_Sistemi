using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class RefreshTokenRepository : GenericRepository<RefreshToken>, IRefreshTokenRepository
{
    public RefreshTokenRepository(AppDbContext context) : base(context) { }

    public async Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(rt => rt.Token == token && !rt.IsDeleted && !rt.IsRevoked, cancellationToken);

    public async Task RevokeAllUserTokensAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var tokens = await DbSet.Where(rt => rt.UserId == userId && !rt.IsRevoked).ToListAsync(cancellationToken);
        foreach (var token in tokens)
        {
            token.IsRevoked = true;
            token.RevokedAt = DateTime.UtcNow;
        }
        DbSet.UpdateRange(tokens);
    }
}
