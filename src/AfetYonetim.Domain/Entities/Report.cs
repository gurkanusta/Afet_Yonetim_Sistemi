namespace AfetYonetim.Domain.Entities;

public class Report : BaseEntity
{
    public Guid UserId { get; set; }
    public string Category { get; set; } = null!;
    public string UrgencyLevel { get; set; } = "Medium";
    public string Description { get; set; } = null!;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double? GpsAccuracy { get; set; }
    public DateTime? ClosedAt { get; set; }
    public string Status { get; set; } = "Open";
    public string VerificationSource { get; set; } = "Primary";
    public Guid? VerifiedBy { get; set; }
    public DateTime? VerifiedAt { get; set; }
    public int ReputationImpact { get; set; }
    public Guid? NlpClusterId { get; set; }

    public User User { get; set; } = null!;
    public NlpCluster? NlpCluster { get; set; }
}
