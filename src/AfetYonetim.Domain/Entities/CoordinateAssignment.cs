namespace AfetYonetim.Domain.Entities;

public class CoordinateAssignment : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid? MahalleId { get; set; }
    public string? MahalleAdi { get; set; }
    public bool CanDeleteReports { get; set; }
    public bool CanVerifyReports { get; set; } = true;
    public bool CanManageUsers { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public Guid? ApprovedBy { get; set; }

    public User User { get; set; } = null!;
}
