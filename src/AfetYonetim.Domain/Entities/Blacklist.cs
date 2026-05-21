namespace AfetYonetim.Domain.Entities;

public class Blacklist : BaseEntity
{
    public string? IpAddress { get; set; }
    public Guid? UserId { get; set; }
    public string? Reason { get; set; }
    public DateTime ExpiresAt { get; set; }

    public User? User { get; set; }
}
