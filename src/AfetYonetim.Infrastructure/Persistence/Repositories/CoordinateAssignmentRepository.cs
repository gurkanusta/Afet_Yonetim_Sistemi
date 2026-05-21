using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class CoordinateAssignmentRepository : GenericRepository<CoordinateAssignment>, ICoordinateAssignmentRepository
{
    public CoordinateAssignmentRepository(AppDbContext context) : base(context) { }

    public async Task<CoordinateAssignment?> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(c => c.UserId == userId && !c.IsDeleted, cancellationToken);
}
