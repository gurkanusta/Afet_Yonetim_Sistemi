using Microsoft.EntityFrameworkCore;
using AfetYonetim.Domain.Entities;

namespace AfetYonetim.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<NlpCluster> NlpClusters => Set<NlpCluster>();
    public DbSet<CoordinateAssignment> CoordinateAssignments => Set<CoordinateAssignment>();
    public DbSet<UserActivityLog> UserActivityLogs => Set<UserActivityLog>();
    public DbSet<Blacklist> Blacklists => Set<Blacklist>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<IncidentMessage> IncidentMessages => Set<IncidentMessage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Phone).IsUnique();
            entity.HasIndex(e => e.TcNo).IsUnique().HasFilter("[TcNo] IS NOT NULL");
            entity.HasIndex(e => e.Role);
            entity.HasIndex(e => e.ReputationScore);
            entity.Property(e => e.ReputationScore).HasDefaultValue(50);
        });

        modelBuilder.Entity<Report>(entity =>
        {
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.Category);
            entity.HasIndex(e => e.UrgencyLevel);
            entity.HasIndex(e => e.CreatedAt);
            entity.HasIndex(e => e.NlpClusterId);
            entity.HasOne(e => e.User).WithMany(u => u.Reports).HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(e => e.NlpCluster).WithMany(c => c.Reports).HasForeignKey(e => e.NlpClusterId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Offer>(entity =>
        {
            entity.HasIndex(e => e.Status);
            entity.HasOne(e => e.User).WithMany(u => u.Offers).HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<NlpCluster>(entity =>
        {
            entity.HasIndex(e => e.IsActive);
            entity.HasIndex(e => e.ClusterCategory);
        });

        modelBuilder.Entity<CoordinateAssignment>(entity =>
        {
            entity.HasOne(e => e.User).WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<UserActivityLog>(entity =>
        {
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.Timestamp);
            entity.HasIndex(e => e.Status);
            entity.HasOne(e => e.User).WithMany(u => u.ActivityLogs).HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Blacklist>(entity =>
        {
            entity.HasIndex(e => e.IpAddress);
            entity.HasIndex(e => e.UserId);
            entity.HasOne(e => e.User).WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(e => e.Token).IsUnique();
            entity.HasIndex(e => e.UserId);
            entity.HasOne(e => e.User).WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    if (entry.Entity.Id == Guid.Empty)
                        entry.Entity.Id = Guid.NewGuid();
                    entry.Entity.CreatedAt = DateTime.UtcNow;
                    break;
                case EntityState.Modified:
                    entry.Entity.UpdatedAt = DateTime.UtcNow;
                    break;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}
