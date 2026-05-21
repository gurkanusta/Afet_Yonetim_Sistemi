using System.Linq.Expressions;
using AfetYonetim.Domain.Entities;

namespace AfetYonetim.Domain.Interfaces;

public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<T>> ListAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<T>> ListAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default);
    Task<int> CountAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default);
    Task<T> AddAsync(T entity, CancellationToken cancellationToken = default);
    Task UpdateAsync(T entity, CancellationToken cancellationToken = default);
    void Delete(T entity);
    Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default);
}

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByPhoneAsync(string phone, CancellationToken cancellationToken = default);
}

public interface IReportRepository : IRepository<Report>
{
    Task<IReadOnlyList<Report>> GetActiveReportsAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Report>> GetReportsInRadiusAsync(double latitude, double longitude, double radiusKm, CancellationToken cancellationToken = default);
}

public interface IOfferRepository : IRepository<Offer>
{
    Task<IReadOnlyList<Offer>> GetActiveOffersAsync(CancellationToken cancellationToken = default);
}

public interface INlpClusterRepository : IRepository<NlpCluster>
{
    Task<IReadOnlyList<NlpCluster>> GetActiveClustersAsync(CancellationToken cancellationToken = default);
    Task<NlpCluster?> FindSimilarClusterAsync(string category, string urgency, double latitude, double longitude, double threshold, CancellationToken cancellationToken = default);
}

public interface ICoordinateAssignmentRepository : IRepository<CoordinateAssignment>
{
    Task<CoordinateAssignment?> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
}

public interface IUserActivityLogRepository : IRepository<UserActivityLog>
{
}

public interface IBlacklistRepository : IRepository<Blacklist>
{
    Task<bool> IsBlacklistedAsync(Guid userId, string? ipAddress, CancellationToken cancellationToken = default);
}

public interface IRefreshTokenRepository : IRepository<RefreshToken>
{
    Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken cancellationToken = default);
    Task RevokeAllUserTokensAsync(Guid userId, CancellationToken cancellationToken = default);
}
