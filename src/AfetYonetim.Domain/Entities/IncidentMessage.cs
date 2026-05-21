namespace AfetYonetim.Domain.Entities;

public class IncidentMessage : BaseEntity
{
    public Guid FromUserId { get; set; }
    public string ToIncidentId { get; set; } = null!;
    public string Text { get; set; } = null!;

    public User FromUser { get; set; } = null!;
}
