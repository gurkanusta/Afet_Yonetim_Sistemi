namespace AfetYonetim.Domain.Entities;

public class User : BaseEntity
{
    public string Phone { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string? TcNo { get; set; }
    public string Role { get; set; } = "CITIZEN";
    public string? Address { get; set; }
    public string? Mahalle { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsBlacklisted { get; set; }
    public int ReputationScore { get; set; } = 50;
    public int TotalReportCount { get; set; }
    public int VerifiedReportCount { get; set; }
    public int FakeReportCount { get; set; }

    public ICollection<Report> Reports { get; set; } = new List<Report>();
    public ICollection<Offer> Offers { get; set; } = new List<Offer>();
    public ICollection<UserActivityLog> ActivityLogs { get; set; } = new List<UserActivityLog>();
}
