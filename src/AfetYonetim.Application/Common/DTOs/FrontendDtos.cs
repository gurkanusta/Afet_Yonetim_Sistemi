namespace AfetYonetim.Application.Common.DTOs;

// Frontend-compatible DTOs with Turkish enum values
// These are separate from the internal DTOs to allow independent evolution

// ─── Auth ───
public record FeAuthUser(
    string Id, string FullName, string Phone, string Neighborhood,
    string Role, int TrustScore, bool Verified, string CreatedAt);

public record FeAuthResponse(FeAuthUser User, string Token);

public record FeSmsLoginPayload(string Phone);

public record FeOtpVerifyPayload(string Phone, string Code);

public record FeRegisterPayload(
    string FullName, string Phone, string Neighborhood,
    string IdentityType, bool KvkkAccepted);

// ─── Incidents (Reports + Offers unified) ───
public record FeGeoPoint(double Lat, double Lng);

public record FeIncidentReporter(string Id, string Name, string? Phone, int TrustScore);

public record FeIncident(
    string Id, string Type, string Category, string Urgency,
    string Description, FeGeoPoint Location, string Status,
    string CreatedAt, string UpdatedAt, FeIncidentReporter Reporter,
    string Source, string? VerifiedBy, int? HelpersCount);

public record FeCreateNeedPayload(
    string Category, string Urgency, string Description, FeGeoPoint Location);

public record FeCreateOfferPayload(
    string Category, int HelpersCount, string Description, FeGeoPoint Location);

public record FePaginatedIncidents(List<FeIncident> Items, int Total, int Page, int PageSize);

// ─── Users ───
public record FeManagedUser(
    string Id, string FullName, string Phone, string Neighborhood,
    string Role, int TrustScore, bool Blocked, string? BlockedReason,
    string? IpAddress, string LastActiveAt, int ReportsCount, int FlagsCount);

// ─── Reports ───
public record FeCategoryCount(string Label, int Count);

public record FeReportSummary(
    FeReportRange Range, int Total, List<FeCategoryCount> ByCategory,
    List<FeCategoryCount> ByUrgency, double VerifiedRatio, double ResolvedRatio);

public record FeReportRange(string Start, string End);

// ─── Settings ───
public record FeSystemSettings(
    int TrustScoreMinVisible, int TrustScoreVerifyBoost, int TrustScoreFakePenalty,
    double GpsToleranceKm, string SmsProvider, bool EdevletEnabled);

// ─── Misc ───
public record FeApiResponse<T>(bool Success, T Data, string? Message);
public record FeOkResponse(bool Ok);
