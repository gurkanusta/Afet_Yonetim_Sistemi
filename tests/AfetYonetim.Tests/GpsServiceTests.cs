using AfetYonetim.Infrastructure.Gps;
using FluentAssertions;

namespace AfetYonetim.Tests;

public class GpsServiceTests
{
    private readonly GpsService _gpsService = new();

    [Theory]
    [InlineData(41.0082, 28.9784, 41.0082, 28.9784, 0)]       // Same point
    [InlineData(41.0082, 28.9784, 41.0422, 29.0070, 4.5)]      // ~4.5 km
    [InlineData(41.0082, 28.9784, 39.9208, 32.8541, 350)]       // ~350 km (Istanbul to Ankara)
    public void CalculateDistance_ReturnsCorrectDistance(double lat1, double lon1, double lat2, double lon2, double expectedApproxKm)
    {
        var distance = _gpsService.CalculateDistance(lat1, lon1, lat2, lon2);

        if (expectedApproxKm == 0)
            distance.Should().Be(0);
        else
            distance.Should().BeApproximately(expectedApproxKm, expectedApproxKm * 0.3); // 30% tolerance
    }

    [Theory]
    [InlineData(41.0082, 28.9784, 41.0090, 28.9790, 1.0, true)]
    [InlineData(41.0082, 28.9784, 41.0422, 29.0070, 1.0, false)]
    public void IsWithinRadius_WorksCorrectly(double lat1, double lon1, double lat2, double lon2, double radiusKm, bool expected)
    {
        var result = _gpsService.IsWithinRadius(lat1, lon1, lat2, lon2, radiusKm);
        result.Should().Be(expected);
    }
}
