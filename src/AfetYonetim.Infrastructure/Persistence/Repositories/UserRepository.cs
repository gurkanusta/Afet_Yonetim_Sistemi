using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class UserRepository : GenericRepository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<User?> GetByPhoneAsync(string phone, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(u => u.Phone == phone && !u.IsDeleted, cancellationToken);
}
