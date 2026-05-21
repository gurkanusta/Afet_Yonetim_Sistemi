namespace AfetYonetim.Application.Common.Interfaces;

public interface IGpsService
{
    double CalculateDistance(double lat1, double lon1, double lat2, double lon2);
    bool IsWithinRadius(double lat1, double lon1, double lat2, double lon2, double radiusKm);
}
