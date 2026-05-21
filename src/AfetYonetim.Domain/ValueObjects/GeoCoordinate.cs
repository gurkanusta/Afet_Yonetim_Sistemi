namespace AfetYonetim.Domain.ValueObjects;

public class GeoCoordinate
{
    public double Latitude { get; }
    public double Longitude { get; }

    public GeoCoordinate(double latitude, double longitude)
    {
        if (latitude < -90 || latitude > 90)
            throw new ArgumentException("Enlem -90 ile 90 arasında olmalıdır.", nameof(latitude));
        if (longitude < -180 || longitude > 180)
            throw new ArgumentException("Boylam -180 ile 180 arasında olmalıdır.", nameof(longitude));

        Latitude = latitude;
        Longitude = longitude;
    }

    public override bool Equals(object? obj) =>
        obj is GeoCoordinate other && Latitude == other.Latitude && Longitude == other.Longitude;

    public override int GetHashCode() => HashCode.Combine(Latitude, Longitude);
}
