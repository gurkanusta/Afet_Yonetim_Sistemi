using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Infrastructure.Persistence.Repositories;

public class UserActivityLogRepository : GenericRepository<UserActivityLog>, IUserActivityLogRepository
{
    public UserActivityLogRepository(AppDbContext context) : base(context) { }
}
