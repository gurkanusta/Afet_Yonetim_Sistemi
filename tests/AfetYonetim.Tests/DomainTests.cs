using AfetYonetim.Domain.ValueObjects;
using FluentAssertions;

namespace AfetYonetim.Tests;

public class DomainTests
{
    [Fact]
    public void GeoCoordinate_ValidCoords_CreatesSuccessfully()
    {
        var coord = new GeoCoordinate(41.0082, 28.9784);

        coord.Latitude.Should().Be(41.0082);
        coord.Longitude.Should().Be(28.9784);
    }

    [Theory]
    [InlineData(-91, 0)]
    [InlineData(91, 0)]
    [InlineData(0, -181)]
    [InlineData(0, 181)]
    public void GeoCoordinate_InvalidCoords_ThrowsException(double lat, double lon)
    {
        Action act = () => new GeoCoordinate(lat, lon);
        act.Should().Throw<ArgumentException>();
    }

    [Theory]
    [InlineData("+905551234567", true)]
    [InlineData("05551234567", false)]
    [InlineData("+90555", false)]
    [InlineData("abc", false)]
    public void PhoneNumber_Validation_Works(string phone, bool expected)
    {
        PhoneNumber.IsValid(phone).Should().Be(expected);
    }

    [Fact]
    public void PhoneNumber_CreatesWithValidFormat()
    {
        var phone = new PhoneNumber("+905551234567");
        phone.Value.Should().Be("+905551234567");
    }

    [Fact]
    public void PhoneNumber_InvalidFormat_ThrowsException()
    {
        Action act = () => new PhoneNumber("05551234567");
        act.Should().Throw<ArgumentException>();
    }
}
