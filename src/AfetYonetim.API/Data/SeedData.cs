using AfetYonetim.Domain.Entities;
using AfetYonetim.Infrastructure.Persistence;

namespace AfetYonetim.API.Data;

public static class SeedData
{
    public static async Task InitializeAsync(AppDbContext db)
    {
        if (db.Users.Any()) return;

        var testUser = new User
        {
            Id = Guid.Parse("a0000000-0000-0000-0000-000000000001"),
            Phone = "+905551234567",
            Name = "Ali Yılmaz",
            Role = "CITIZEN",
            ReputationScore = 80,
            TotalReportCount = 3,
            VerifiedReportCount = 2
        };

        var testUser2 = new User
        {
            Id = Guid.Parse("a0000000-0000-0000-0000-000000000002"),
            Phone = "+905559876543",
            Name = "Ayşe Demir",
            Role = "CITIZEN",
            ReputationScore = 65,
            TotalReportCount = 1,
            VerifiedReportCount = 1
        };

        var coordinator = new User
        {
            Id = Guid.Parse("a0000000-0000-0000-0000-000000000003"),
            Phone = "+905551112233",
            Name = "Mehmet Koordinatör",
            Role = "COORDINATOR",
            ReputationScore = 90
        };

        var admin = new User
        {
            Id = Guid.Parse("a0000000-0000-0000-0000-000000000004"),
            Phone = "+905554445566",
            Name = "Admin Kullanıcı",
            Role = "ADMIN",
            ReputationScore = 100
        };

        db.Users.AddRange(testUser, testUser2, coordinator, admin);

        var reports = new[]
        {
            CreateReport(testUser.Id, "Water", "High", "İçme suyu yok, 5 kişilik aile. Acil yardım bekliyoruz.", 41.0082, 28.9784, "Primary", "Open"),
            CreateReport(testUser2.Id, "Food", "High", "Bebek maması ve temel gıda ihtiyacı var. 2 çocuklu aile.", 39.9334, 32.8597, "Primary", "Open"),
            CreateReport(testUser.Id, "Medical", "High", "Diyabet hastası için insülin gerekli. Acil!", 38.4192, 27.1287, "Primary", "Open"),
            CreateReport(testUser2.Id, "Shelter", "Medium", "Evimiz hasar gördü, geçici barınma ihtiyacımız var. 3 kişi.", 37.8667, 32.4833, "Primary", "Verified"),
            CreateReport(testUser.Id, "Food", "Medium", "Kuru gıda ve konserve ihtiyacı. 10 aileye dağıtılacak.", 36.8969, 30.7133, "Secondary", "Verified"),
            CreateReport(testUser2.Id, "Water", "Low", "Mahalle çeşmesi bozuk, su taşıma desteği lazım.", 41.2867, 36.3300, "Primary", "Open"),
            CreateReport(testUser.Id, "Medical", "Medium", "Yaşlı hasta için ilaç temini gerekli. Tansiyon ilacı.", 40.1885, 29.0610, "Primary", "Open"),
        };

        db.Reports.AddRange(reports);

        var offers = new[]
        {
            CreateOffer(testUser2.Id, "Food Distribution", 5, 41.0100, 28.9800, "Active"),
            CreateOffer(testUser.Id, "Water Delivery", 3, 39.9200, 32.8600, "Active"),
            CreateOffer(testUser2.Id, "Transportation", 2, 38.4100, 27.1400, "Active"),
        };

        db.Offers.AddRange(offers);

        await db.SaveChangesAsync();
    }

    private static Report CreateReport(Guid userId, string category, string urgency,
        string description, double lat, double lng, string source, string status)
    {
        return new Report
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Category = category,
            UrgencyLevel = urgency,
            Description = description,
            Latitude = lat,
            Longitude = lng,
            VerificationSource = source,
            Status = status,
            CreatedAt = DateTime.UtcNow.AddHours(-new Random().Next(1, 72))
        };
    }

    private static Offer CreateOffer(Guid userId, string offerType, int peopleCount,
        double lat, double lng, string status)
    {
        return new Offer
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            OfferType = offerType,
            PeopleCount = peopleCount,
            Latitude = lat,
            Longitude = lng,
            Status = status,
            CreatedAt = DateTime.UtcNow.AddHours(-new Random().Next(1, 48))
        };
    }
}
