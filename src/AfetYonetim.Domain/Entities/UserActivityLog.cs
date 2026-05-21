namespace AfetYonetim.Domain.Entities;

public class UserActivityLog : BaseEntity
{
    public Guid UserId { get; set; }
    public string Action { get; set; } = null!;
    public Guid? ReportId { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string Status { get; set; } = "Success";
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}
