using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Domain.Entities;

namespace AfetYonetim.API.Mapping;

public static class FrontendMapper
{
    // ─── Category ───
    public static readonly Dictionary<string, string> TrToEnCategory = new()
    {
        ["su"] = "Water", ["gida"] = "Food", ["tibbi"] = "Medical",
        ["barinma"] = "Shelter", ["diger"] = "Other"
    };
    public static readonly Dictionary<string, string> EnToTrCategory = new()
    {
        ["Water"] = "su", ["Food"] = "gida", ["Medical"] = "tibbi",
        ["Shelter"] = "barinma", ["Other"] = "diger"
    };

    // ─── Urgency ───
    public static readonly Dictionary<string, string> TrToEnUrgency = new()
    {
        ["dusuk"] = "Low", ["orta"] = "Medium", ["yuksek"] = "High"
    };
    public static readonly Dictionary<string, string> EnToTrUrgency = new()
    {
        ["Low"] = "dusuk", ["Medium"] = "orta", ["High"] = "yuksek"
    };

    // ─── Status ───
    public static readonly Dictionary<string, string> TrToEnStatus = new()
    {
        ["acik"] = "Open", ["dogrulandi"] = "Verified",
        ["kapali"] = "Closed", ["sahte"] = "Fake"
    };
    public static readonly Dictionary<string, string> EnToTrStatus = new()
    {
        ["Open"] = "acik", ["Verified"] = "dogrulandi",
        ["Closed"] = "kapali", ["Fake"] = "sahte", ["Matched"] = "eslestirildi"
    };

    // ─── Source ───
    public static readonly Dictionary<string, string> EnToTrSource = new()
    {
        ["Primary"] = "birincil", ["Secondary"] = "dolayli"
    };

    // ─── Offer Category ───
    public static readonly Dictionary<string, string> TrToEnOfferCategory = new()
    {
        ["gida_dagitim"] = "Food Distribution",
        ["su_tasima"] = "Water Delivery",
        ["insaat"] = "Construction Help",
        ["ulasim"] = "Transportation",
        ["diger"] = "Other"
    };
    public static readonly Dictionary<string, string> EnToTrOfferCategory = new()
    {
        ["Food Distribution"] = "gida_dagitim",
        ["Water Delivery"] = "su_tasima",
        ["Construction Help"] = "insaat",
        ["Transportation"] = "ulasim",
        ["Other"] = "diger"
    };

    // ─── Role ───
    public static readonly Dictionary<string, string> EnToTrRole = new()
    {
        ["CITIZEN"] = "vatandas", ["COORDINATOR"] = "koordinator", ["ADMIN"] = "admin"
    };
    public static readonly Dictionary<string, string> TrToEnRole = new()
    {
        ["vatandas"] = "CITIZEN", ["muhtar"] = "COORDINATOR",
        ["koordinator"] = "COORDINATOR", ["afad_stk"] = "ADMIN", ["admin"] = "ADMIN"
    };

    // ─── User / UserDto → FeAuthUser ───
    public static FeAuthUser ToFeAuthUser(User user) => new(
        Id: user.Id.ToString(),
        FullName: user.Name,
        Phone: user.Phone,
        Neighborhood: user.Address ?? user.Mahalle ?? "Bilinmiyor",
        Role: EnToTrRole.GetValueOrDefault(user.Role, "vatandas"),
        TrustScore: user.ReputationScore,
        Verified: user.TcNo != null,
        CreatedAt: user.CreatedAt.ToString("O"));

    public static FeAuthUser ToFeAuthUser(UserDto dto) => new(
        Id: dto.Id.ToString(),
        FullName: dto.Name,
        Phone: dto.Phone,
        Neighborhood: "Bilinmiyor",
        Role: EnToTrRole.GetValueOrDefault(dto.Role, "vatandas"),
        TrustScore: dto.ReputationScore,
        Verified: dto.TcNo != null,
        CreatedAt: DateTime.UtcNow.ToString("O"));

    // ─── Report → FeIncident ───
    public static FeIncident ToFeIncident(Report report)
    {
        EnToTrCategory.TryGetValue(report.Category, out var trCat);
        EnToTrUrgency.TryGetValue(report.UrgencyLevel, out var trUrg);
        EnToTrStatus.TryGetValue(report.Status, out var trStat);
        EnToTrSource.TryGetValue(report.VerificationSource, out var trSrc);

        return new FeIncident(
            Id: report.Id.ToString(),
            Type: "ihtiyac",
            Category: trCat ?? "diger",
            Urgency: trUrg ?? "orta",
            Description: report.Description,
            Location: new FeGeoPoint(report.Latitude, report.Longitude),
            Status: trStat ?? "acik",
            CreatedAt: report.CreatedAt.ToString("O"),
            UpdatedAt: (report.UpdatedAt ?? report.CreatedAt).ToString("O"),
            Reporter: new FeIncidentReporter(
                Id: report.UserId.ToString(),
                Name: report.User?.Name ?? "Bilinmiyor",
                Phone: report.User?.Phone,
                TrustScore: report.User?.ReputationScore ?? 50
            ),
            Source: trSrc ?? "birincil",
            VerifiedBy: report.VerifiedBy?.ToString(),
            HelpersCount: null
        );
    }

    // ─── Offer → FeIncident ───
    public static FeIncident ToFeIncidentFromOffer(Offer offer)
    {
        EnToTrOfferCategory.TryGetValue(offer.OfferType, out var trCat);
        var trStatus = offer.Status switch
        {
            "Active" => "acik", "Matched" => "eslestirildi", "Completed" => "kapali", _ => "acik"
        };

        return new FeIncident(
            Id: offer.Id.ToString(),
            Type: "yardim",
            Category: trCat ?? "diger",
            Urgency: "dusuk",
            Description: $"{offer.OfferType} - {offer.PeopleCount} kişi",
            Location: new FeGeoPoint(offer.Latitude, offer.Longitude),
            Status: trStatus,
            CreatedAt: offer.CreatedAt.ToString("O"),
            UpdatedAt: (offer.UpdatedAt ?? offer.CreatedAt).ToString("O"),
            Reporter: new FeIncidentReporter(
                Id: offer.UserId.ToString(),
                Name: offer.User?.Name ?? "Bilinmiyor",
                Phone: offer.User?.Phone,
                TrustScore: offer.User?.ReputationScore ?? 50
            ),
            Source: "birincil",
            VerifiedBy: null,
            HelpersCount: offer.PeopleCount
        );
    }

    // ─── User → FeManagedUser ───
    public static FeManagedUser ToFeManagedUser(User user)
    {
        return new FeManagedUser(
            Id: user.Id.ToString(),
            FullName: user.Name,
            Phone: user.Phone,
            Neighborhood: user.Address ?? user.Mahalle ?? "Bilinmiyor",
            Role: EnToTrRole.GetValueOrDefault(user.Role, "vatandas"),
            TrustScore: user.ReputationScore,
            Blocked: user.IsBlacklisted,
            BlockedReason: user.IsBlacklisted ? "Yönetici tarafından engellendi" : null,
            IpAddress: null,
            LastActiveAt: (user.UpdatedAt ?? user.CreatedAt).ToString("O"),
            ReportsCount: user.TotalReportCount,
            FlagsCount: user.FakeReportCount
        );
    }
}
