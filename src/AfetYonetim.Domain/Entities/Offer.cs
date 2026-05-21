namespace AfetYonetim.Domain.Entities;

public class Offer : BaseEntity
{
    public Guid UserId { get; set; }
    public string OfferType { get; set; } = null!;
    public int PeopleCount { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string Status { get; set; } = "Active";
    public string? MatchedReportIds { get; set; }

    public User User { get; set; } = null!;
}
