namespace AfetYonetim.Domain.Entities;

public class NlpCluster : BaseEntity
{
    public string? ClusterName { get; set; }
    public string ClusterCategory { get; set; } = null!;
    public string ClusterUrgency { get; set; } = "Medium";
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public int Radius { get; set; } = 500;
    public int ReportCount { get; set; } = 1;
    public DateTime LastUpdatedAt { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<Report> Reports { get; set; } = new List<Report>();
}
