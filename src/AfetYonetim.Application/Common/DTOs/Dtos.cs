namespace AfetYonetim.Application.Common.DTOs;

public record UserDto(Guid Id, string Name, string Phone, string? TcNo, string Role, int ReputationScore);

public record AuthResponseDto(string AccessToken, string RefreshToken, UserDto User);

public record SmsRequestDto(string Phone, string Role);

public record SmsVerifyDto(string Phone, string Otp, string Name, string? Address, string Role);

public record RefreshTokenDto(string RefreshToken);

public record CreateReportDto(string Category, string UrgencyLevel, string Description, double Latitude, double Longitude, double? GpsAccuracy);

public record ReportDto(
    Guid Id, string Category, string UrgencyLevel, string Description,
    double Latitude, double Longitude, string Status, string VerificationSource,
    DateTime CreatedAt, UserDto CreatedBy, ClusterInfoDto? ClusterInfo);

public record ClusterInfoDto(Guid ClusterId, string ClusterName, int ReportCount);

public record ReportListDto(IReadOnlyList<ReportDto> Data, int Total, int Page, int PageSize);

public record MapPinDto(Guid Id, double Lat, double Lng, string Color, string Category, string Urgency, string Verification, int ReputationScore, Guid? ClusterId);

public record MapClusterDto(Guid Id, string Name, double Lat, double Lng, int Radius, int ReportCount, string AvgUrgency);

public record ActiveMapDataDto(List<MapPinDto> Pins, List<MapClusterDto> Clusters);

public record CreateOfferDto(string OfferType, int PeopleCount, double Latitude, double Longitude);

public record OfferDto(Guid Id, string OfferType, int PeopleCount, double Latitude, double Longitude, string Status, int MatchedReports, DateTime CreatedAt);

public record OfferMatchDto(List<Guid> ReportIds);

public record VerifyReportDto(string? Notes);

public record MarkFakeReportDto(string Reason);

public record CloseReportDto(string ClosedReason, string? Notes);

public record ApproveCoordinatorDto(string Mahalle, string District);

public record BlacklistUserDto(string Reason, long ExpiresIn);

public record PaginatedUserDto(IReadOnlyList<UserDto> Data, int Total, int Page, int PageSize);
